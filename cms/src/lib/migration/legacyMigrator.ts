import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { PrismaClient, PublishStatus } from "@prisma/client";
import type { Payload } from "payload";
import { validateMediaUploadBuffer } from "@/lib/media/validateUpload";
import { validateSafeHref } from "@/lib/validation/urls";
import {
  buildMediaCacheKey,
  buildTwoPassMigrationOrder,
  findExistingDocumentId,
  findExistingMediaBySourceOrHash,
  loadMappingManifest,
  resolveBlogCategoryId,
  resolveRelatedIdsBySlugs,
  saveMappingManifest,
  type LegacyMappingManifest,
} from "@/lib/migration/idMapper";
import {
  convertLegacyBlogToLexical,
  convertLegacyServiceToLexical,
  parseReadingTimeMinutes,
  type BlogLexicalConversionResult,
  type CmsLexicalEditorState,
} from "@/lib/migration/lexicalConverter";
import {
  readLegacyCmsSnapshot,
  type LegacyBlogPostSnapshot,
  type LegacyCmsSnapshot,
  type LegacyServiceSnapshot,
  type LegacySiteSettingSnapshot,
} from "@/lib/migration/legacyReader";

const KEBAB_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CANONICAL_BASE_URL = "https://talentwavedigital.com";

export interface MigrationIssue {
  severity: "blocker" | "warning" | "info";
  entity: string;
  recordSlugOrKey: string;
  field?: string;
  message: string;
}

export interface MediaAssetPreflight {
  sourcePath: string;
  diskPath: string;
  usageCategory: "blog-cover" | "brand-asset" | "unsupported-brand-asset";
  referencedBySlugs: string[];
  altTexts: string[];
  selectedAltText: string;
  exists: boolean;
  sizeBytes: number;
  sha256: string;
  mimeType: string | null;
  width?: number;
  height?: number;
  payloadValid: boolean;
  validationMessage?: string;
}

export interface SeoCheckEntry {
  entity: "service" | "blog-post" | "website-settings";
  slugOrKey: string;
  seoTitleLength: number;
  metaDescriptionLength: number;
  seoKeywordsCount: number;
  proposedCanonicalUrl: string | null;
  withinPayloadLimits: boolean;
}

export interface DryRunReport {
  mode: "dry-run" | "execute";
  executedWrites: boolean;
  databases: {
    source: string;
    destination: string;
  };
  sourceCounts: {
    services: number;
    serviceChallenges: number;
    serviceCapabilities: number;
    serviceDeliverables: number;
    serviceProcessSteps: number;
    serviceReasons: number;
    serviceFaqs: number;
    serviceRelatedLinks: number;
    blogPosts: number;
    blogPostsPublished: number;
    blogPostsDraft: number;
    blogSections: number;
    blogCategories: number;
    blogRelatedLinks: number;
    distinctBlogCoverImages: number;
    siteSettings: number;
    users: number;
    inquiryLeads: number;
    mediaAssets: number;
    auditLogs: number;
  };
  destinationPreStateCounts: {
    users: number;
    services: number;
    blogPosts: number;
    blogCategories: number;
    pages: number;
    media: number;
    inquiries: number;
    auditLogs: number;
    websiteSettings: number;
  };
  destinationPostStateCounts: {
    users: number;
    services: number;
    blogPosts: number;
    blogCategories: number;
    pages: number;
    media: number;
    inquiries: number;
    auditLogs: number;
    websiteSettings: number;
  };
  ownerStrategy: {
    legacyOwnerEmail: string | null;
    payloadOwnerCount: number;
    payloadOwnerIds: string[];
    readyForExecution: boolean;
    strategyNote: string;
  };
  mediaReport: {
    blogCoverFiles: MediaAssetPreflight[];
    brandAssetFiles: MediaAssetPreflight[];
    totalBlogImageReferences: number;
    uniqueBlogCoverFiles: number;
    deduplicatedShareCount: number;
    allValidBlogCovers: boolean;
  };
  seoReport: {
    entries: SeoCheckEntry[];
    maxServiceTitleLen: number;
    maxServiceDescLen: number;
    maxBlogTitleLen: number;
    maxBlogDescLen: number;
    allWithinPayloadLimits: boolean;
  };
  relationshipReport: {
    blogCategoryMatches: Array<{ postSlug: string; categoryName: string; matchedCategorySlug: string }>;
    serviceRelatedLinks: { total: number; resolved: number; missing: string[] };
    blogRelatedLinks: { total: number; resolved: number; missing: string[] };
  };
  editorialStatusCheck: {
    servicesByTargetStatus: Record<string, number>;
    blogsByTargetStatus: Record<string, number>;
    draftPostSlug: string | null;
    draftPostConfirmedDraft: boolean;
  };
  lexicalPreviews: {
    samplePublishedBlog: {
      slug: string;
      tableOfContents: BlogLexicalConversionResult["tableOfContents"];
      stats: BlogLexicalConversionResult["stats"];
      lexicalRootChildrenPreview: CmsLexicalEditorState["root"]["children"];
    } | null;
    sampleService: {
      slug: string;
      fullDescriptionPreview: CmsLexicalEditorState["root"]["children"];
    } | null;
  };
  mappingPreview: {
    passOrder: readonly string[];
    plannedBlogCategories: Array<{ legacyId: string; slug: string; action: "create" | "update" }>;
    plannedServices: Array<{ legacyId: string; slug: string; action: "create" | "update" }>;
    plannedBlogPosts: Array<{ legacyId: string; slug: string; status: string; action: "create" | "update" }>;
    plannedMediaKeys: string[];
  };
  issues: MigrationIssue[];
  blockers: MigrationIssue[];
  schemaCompatible: boolean;
}

export interface RunMigrationOptions {
  /** Must be explicitly true AND confirmExecute === true to perform writes. Defaults to false (dry-run). */
  execute?: boolean;
  confirmExecute?: boolean;
  publicAssetsDir?: string;
  manifestPath?: string;
}

function mapPublishStatus(status: PublishStatus): {
  editorialStatus: "draft" | "in_review" | "published" | "archived";
  _status: "draft" | "published";
} {
  switch (status) {
    case "PUBLISHED":
      return { editorialStatus: "published", _status: "published" };
    case "IN_REVIEW":
      return { editorialStatus: "in_review", _status: "draft" };
    case "ARCHIVED":
      return { editorialStatus: "archived", _status: "draft" };
    case "DRAFT":
    default:
      return { editorialStatus: "draft", _status: "draft" };
  }
}

function checkMaxLen(
  issues: MigrationIssue[],
  entity: string,
  slugOrKey: string,
  field: string,
  value: string | null | undefined,
  max: number
) {
  if (value && value.length > max) {
    issues.push({
      severity: "blocker",
      entity,
      recordSlugOrKey: slugOrKey,
      field,
      message: `Field length ${value.length} exceeds Payload schema maxLength ${max}.`,
    });
  }
}

function checkRequiredString(
  issues: MigrationIssue[],
  entity: string,
  slugOrKey: string,
  field: string,
  value: string | null | undefined
) {
  if (!value || value.trim().length === 0) {
    issues.push({
      severity: "blocker",
      entity,
      recordSlugOrKey: slugOrKey,
      field,
      message: `Required field '${field}' is missing or empty.`,
    });
  }
}

function validateKebabSlug(
  issues: MigrationIssue[],
  entity: string,
  slug: string
) {
  if (!KEBAB_SLUG_REGEX.test(slug)) {
    issues.push({
      severity: "blocker",
      entity,
      recordSlugOrKey: slug,
      field: "slug",
      message: `Slug '${slug}' fails Payload lowercase kebab-case validation.`,
    });
  }
}

async function queryDestinationCounts(payload: Payload) {
  const [
    users,
    services,
    blogPosts,
    blogCategories,
    pages,
    media,
    inquiries,
    auditLogs,
    settingsRes,
  ] = await Promise.all([
    payload.count({ collection: "users", overrideAccess: true }),
    payload.count({ collection: "services", overrideAccess: true }),
    payload.count({ collection: "blog-posts", overrideAccess: true }),
    payload.count({ collection: "blog-categories", overrideAccess: true }),
    payload.count({ collection: "pages", overrideAccess: true }),
    payload.count({ collection: "media", overrideAccess: true }),
    payload.count({ collection: "inquiries", overrideAccess: true }),
    payload.count({ collection: "audit-logs", overrideAccess: true }),
    payload.db.pool.query<{ cnt: string }>(
      "SELECT count(*)::text AS cnt FROM website_settings"
    ),
  ]);

  return {
    users: users.totalDocs,
    services: services.totalDocs,
    blogPosts: blogPosts.totalDocs,
    blogCategories: blogCategories.totalDocs,
    pages: pages.totalDocs,
    media: media.totalDocs,
    inquiries: inquiries.totalDocs,
    auditLogs: auditLogs.totalDocs,
    websiteSettings: Number.parseInt(settingsRes.rows[0]?.cnt ?? "0", 10),
  };
}

function buildServicePayload(
  service: LegacyServiceSnapshot,
  publishedById?: string
) {
  const statusMapped = mapPublishStatus(service.status);
  const diagramAllowed = new Set([
    "funnel",
    "matrix",
    "system",
    "architecture",
    "workflow",
    "timeline",
  ]);
  const diagramType = diagramAllowed.has(service.diagramType)
    ? (service.diagramType as
        | "funnel"
        | "matrix"
        | "system"
        | "architecture"
        | "workflow"
        | "timeline")
    : "funnel";

  const fullDescription = convertLegacyServiceToLexical({
    positioningStatement: service.positioningStatement,
    heroSupportingCopy: service.heroSupportingCopy,
    heroCapabilities: service.heroCapabilities,
    challengesHeading: service.challengesHeading,
    challengesDesc: service.challengesDesc,
    approachHeading: service.approachHeading,
    approachDesc: service.approachDesc,
    whyHeading: service.whyHeading,
    whyDesc: service.whyDesc,
  });

  return {
    title: service.title,
    shortTitle: service.shortTitle,
    slug: service.slug,
    legacyId: service.id,
    category: service.category,
    categoryNumber: service.categoryNumber,
    serviceNumber: service.serviceNumber,
    shortDescription: service.positioningStatement,
    heroSupportingCopy: service.heroSupportingCopy,
    heroCapabilities: service.heroCapabilities.map((cap) => ({
      capability: cap,
    })),
    fullDescription,
    icon: service.iconType,
    visualIdentity: {
      accentColor: service.accentColor,
      ambientGlow: service.ambientGlow,
      diagramType,
    },
    challengesSection: {
      eyebrow: service.challengesEyebrow,
      heading: service.challengesHeading,
      description: service.challengesDesc,
    },
    challenges: service.challenges.map((c) => ({
      title: c.title,
      symptom: c.symptom,
      description: c.description,
    })),
    capabilitiesSection: {},
    features: service.capabilities.map((cap) => ({
      title: cap.title,
      description: cap.description,
      tags: cap.tags.map((tag) => ({ tag })),
    })),
    deliverablesSection: {},
    deliverables: service.deliverables.map((d) => ({
      title: d.title,
      category: d.category,
      format: d.format,
      description: d.description,
      items: d.items.map((item) => ({ item })),
    })),
    approachSection: {
      eyebrow: service.approachEyebrow,
      heading: service.approachHeading,
      description: service.approachDesc,
    },
    processSteps: service.processSteps.map((st) => ({
      stepNumber: st.step,
      title: st.title,
      tagline: st.tagline,
      description: st.description,
      outcome: st.outcome,
    })),
    whySection: {
      eyebrow: service.whyEyebrow,
      heading: service.whyHeading,
      description: service.whyDesc,
    },
    benefits: service.whyReasons.map((r) => ({
      title: r.title,
      description: r.description,
      practicalValue: r.practicalValue,
    })),
    faqsSection: {
      eyebrow: service.faqsEyebrow,
      heading: service.faqsHeading,
    },
    faqs: service.faqs.map((f) => ({
      question: f.question,
      answer: f.answer,
    })),
    sortOrder: service.orderIndex,
    editorialStatus: statusMapped.editorialStatus,
    _status: statusMapped._status,
    publishedAt: service.publishedAt ? service.publishedAt.toISOString() : undefined,
    ...(publishedById && statusMapped.editorialStatus === "published"
      ? { publishedBy: publishedById }
      : {}),
    seo: {
      seoTitle: service.seoTitle,
      metaDescription: service.seoDescription,
      canonicalUrl: `${CANONICAL_BASE_URL}/services/${service.slug}`,
      seoKeywords: service.seoKeywords.map((keyword) => ({ keyword })),
    },
  };
}

function buildBlogPostPayload(
  post: LegacyBlogPostSnapshot,
  categoryPayloadId: string,
  featuredImageId?: string,
  ownerId?: string
) {
  const statusMapped = mapPublishStatus(post.status);
  const converted = convertLegacyBlogToLexical({
    introduction: post.introduction,
    tableOfContents: post.tableOfContents,
    sections: post.sections,
  });

  return {
    converted,
    data: {
      title: post.title,
      slug: post.slug,
      legacyId: post.id,
      excerpt: post.excerpt,
      ...(featuredImageId ? { featuredImage: featuredImageId } : {}),
      content: converted.lexicalState,
      tableOfContents: converted.tableOfContents,
      category: categoryPayloadId,
      ...(ownerId ? { author: ownerId } : {}),
      authorDisplayName: post.authorName,
      authorRole: post.authorRole ?? undefined,
      readingTime: parseReadingTimeMinutes(post.readingTime),
      featured: post.featured,
      editorialStatus: statusMapped.editorialStatus,
      _status: statusMapped._status,
      publishedAt: post.publishedAt ? post.publishedAt.toISOString() : undefined,
      ...(ownerId && statusMapped.editorialStatus === "published"
        ? { publishedBy: ownerId }
        : {}),
      seo: {
        seoTitle: post.seoTitle,
        metaDescription: post.seoDescription,
        canonicalUrl:
          statusMapped.editorialStatus === "published"
            ? `${CANONICAL_BASE_URL}/blog/${post.slug}`
            : undefined,
      },
    },
  };
}

function buildWebsiteSettingsPayload(
  setting: LegacySiteSettingSnapshot | null
) {
  const val = setting?.value ?? {};
  const contact = (val.contact as Record<string, unknown> | undefined) ?? {};
  const studio = (val.studio as Record<string, unknown> | undefined) ?? {};
  const availability =
    (val.availability as Record<string, unknown> | undefined) ?? {};
  const socialArr = Array.isArray(val.social)
    ? (val.social as Array<Record<string, unknown>>)
    : [];
  const legalArr = Array.isArray(val.legal)
    ? (val.legal as Array<Record<string, unknown>>)
    : [];

  const websiteName =
    typeof val.name === "string" ? val.name : "Talentwave Digital";
  const tagline = typeof val.tagline === "string" ? val.tagline : "";
  const defaultSeoTitle = tagline
    ? `${websiteName} — ${tagline}`
    : websiteName;
  const defaultSeoDescription =
    typeof val.description === "string" ? val.description : "";

  const allowedPlatforms = new Set([
    "linkedin",
    "x",
    "github",
    "instagram",
    "youtube",
    "facebook",
  ]);

  const socialLinks = socialArr
    .map((item) => {
      const rawLabel =
        typeof item.label === "string" ? item.label.trim().toLowerCase() : "";
      const platform = rawLabel === "twitter" ? "x" : rawLabel;
      const url = typeof item.href === "string" ? item.href.trim() : "";
      const isVerified = item.isVerified !== false;
      if (!allowedPlatforms.has(platform) || !url) {
        return null;
      }
      return {
        platform: platform as
          | "linkedin"
          | "x"
          | "github"
          | "instagram"
          | "youtube"
          | "facebook",
        url,
        isVerified,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const legalLinks = legalArr
    .map((item) => ({
      label: typeof item.label === "string" ? item.label.trim() : "",
      href: typeof item.href === "string" ? item.href.trim() : "",
    }))
    .filter((entry) => entry.label && entry.href);

  return {
    websiteName,
    shortName: typeof val.shortName === "string" ? val.shortName : undefined,
    tagline: tagline || undefined,
    siteUrl: typeof val.url === "string" ? val.url : undefined,
    siteDescription: defaultSeoDescription || undefined,
    contactEmail:
      typeof contact.email === "string" ? contact.email : undefined,
    phoneNumber:
      typeof contact.phoneDisplay === "string"
        ? contact.phoneDisplay
        : typeof contact.phone === "string"
          ? contact.phone
          : undefined,
    rawPhoneNumber:
      typeof contact.phone === "string" ? contact.phone : undefined,
    address:
      typeof contact.address === "string"
        ? contact.address
        : typeof studio.address === "string"
          ? studio.address
          : undefined,
    mapsUrl:
      typeof contact.mapsUrl === "string"
        ? contact.mapsUrl
        : typeof studio.mapsUrl === "string"
          ? studio.mapsUrl
          : undefined,
    consultationUrl:
      typeof contact.consultationUrl === "string"
        ? contact.consultationUrl
        : undefined,
    availabilityBadge:
      typeof availability.badgeText === "string"
        ? availability.badgeText
        : undefined,
    availability: {
      isAcceptingClients: availability.isAcceptingClients !== false,
      intakeNotice:
        typeof availability.intakeNotice === "string"
          ? availability.intakeNotice
          : undefined,
      statusText:
        typeof availability.statusText === "string"
          ? availability.statusText
          : undefined,
    },
    studio: {
      city: typeof studio.city === "string" ? studio.city : undefined,
      timezone:
        typeof studio.timezone === "string" ? studio.timezone : undefined,
      timezoneLabel:
        typeof studio.timezoneLabel === "string"
          ? studio.timezoneLabel
          : undefined,
      location:
        typeof studio.location === "string" ? studio.location : undefined,
    },
    socialLinks,
    defaultSeoTitle,
    defaultSeoDescription,
    legalLinks,
  };
}

function guessMimeType(filename: string): string | undefined {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case ".webp":
      return "image/webp";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".gif":
      return "image/gif";
    case ".avif":
      return "image/avif";
    case ".pdf":
      return "application/pdf";
    case ".svg":
      return "image/svg+xml";
    default:
      return undefined;
  }
}

async function inspectMediaCandidate(
  publicAssetsDir: string,
  sourcePath: string,
  usageCategory: MediaAssetPreflight["usageCategory"],
  referencedBySlugs: string[],
  altTexts: string[]
): Promise<MediaAssetPreflight> {
  const relative = sourcePath.replace(/^\/+/, "");
  const diskPath = path.resolve(publicAssetsDir, relative);

  try {
    const buffer = await fs.readFile(diskPath);
    const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
    const declaredMime = guessMimeType(diskPath);
    try {
      const validated = await validateMediaUploadBuffer({
        buffer,
        filename: path.basename(diskPath),
        declaredMimeType: declaredMime,
      });
      return {
        sourcePath,
        diskPath,
        usageCategory,
        referencedBySlugs,
        altTexts,
        selectedAltText: altTexts[0] || path.basename(diskPath),
        exists: true,
        sizeBytes: validated.sizeBytes,
        sha256,
        mimeType: validated.detectedMimeType,
        width: validated.width,
        height: validated.height,
        payloadValid: true,
      };
    } catch (validationErr) {
      return {
        sourcePath,
        diskPath,
        usageCategory,
        referencedBySlugs,
        altTexts,
        selectedAltText: altTexts[0] || path.basename(diskPath),
        exists: true,
        sizeBytes: buffer.length,
        sha256,
        mimeType: declaredMime ?? null,
        payloadValid: false,
        validationMessage:
          validationErr instanceof Error
            ? validationErr.message
            : "Failed Payload media validation",
      };
    }
  } catch {
    return {
      sourcePath,
      diskPath,
      usageCategory,
      referencedBySlugs,
      altTexts,
      selectedAltText: altTexts[0] || path.basename(diskPath),
      exists: false,
      sizeBytes: 0,
      sha256: "",
      mimeType: null,
      payloadValid: false,
      validationMessage: `File missing on disk at ${diskPath}`,
    };
  }
}

/**
 * Validates all legacy data against Payload schemas and generates a full preflight report.
 * Enforces mandatory dry-run mode unless `execute: true` and `confirmExecute: true` are passed.
 */
export async function runLegacyMigration(
  prisma: PrismaClient,
  payload: Payload,
  options: RunMigrationOptions = {}
): Promise<DryRunReport> {
  const isExecuteMode =
    options.execute === true && options.confirmExecute === true;
  const publicAssetsDir =
    options.publicAssetsDir ||
    path.resolve(process.cwd(), "..", "public");

  const snapshot: LegacyCmsSnapshot = await readLegacyCmsSnapshot(
    prisma,
    payload
  );
  const preCounts = await queryDestinationCounts(payload);

  const issues: MigrationIssue[] = [];
  const seoEntries: SeoCheckEntry[] = [];

  // 1. Owner validation
  const existingOwners = await payload.find({
    collection: "users",
    where: { role: { equals: "OWNER" } },
    limit: 5,
    overrideAccess: true,
    depth: 0,
  });
  const payloadOwnerIds = existingOwners.docs.map((d) => String(d.id));
  const legacyOwner = snapshot.users.find((u) => u.role === "OWNER") ?? null;

  if (existingOwners.totalDocs === 0) {
    issues.push({
      severity: isExecuteMode ? "blocker" : "warning",
      entity: "users",
      recordSlugOrKey: legacyOwner?.email ?? "owner",
      field: "role=OWNER",
      message:
        "No OWNER exists in talentwave_payload yet. Run `npm run provision:owner` before executing actual data migration so publishedBy & author link to the Workspace Owner UUID (Argon2id hashes are never migrated).",
    });
  }

  // 2. Media preflight (Blog cover images + root PNG/SVG/ICO brand assets)
  const coverRefMap = new Map<
    string,
    { slugs: string[]; alts: string[] }
  >();
  // Prioritize PUBLISHED posts so shared cover images inherit published editorial alt text
  const orderedForMediaAlt = [...snapshot.blogPosts].sort((a, b) =>
    a.status === "PUBLISHED" && b.status !== "PUBLISHED"
      ? -1
      : a.status !== "PUBLISHED" && b.status === "PUBLISHED"
        ? 1
        : 0
  );
  for (const post of orderedForMediaAlt) {
    const existing = coverRefMap.get(post.coverImage) ?? { slugs: [], alts: [] };
    existing.slugs.push(post.slug);
    if (post.coverImageAlt && !existing.alts.includes(post.coverImageAlt)) {
      existing.alts.push(post.coverImageAlt);
    }
    coverRefMap.set(post.coverImage, existing);
  }

  const blogCoverFiles: MediaAssetPreflight[] = [];
  for (const [srcPath, meta] of coverRefMap.entries()) {
    const checked = await inspectMediaCandidate(
      publicAssetsDir,
      srcPath,
      "blog-cover",
      meta.slugs,
      meta.alts
    );
    blogCoverFiles.push(checked);
    if (!checked.payloadValid) {
      issues.push({
        severity: "blocker",
        entity: "media",
        recordSlugOrKey: srcPath,
        message: checked.validationMessage || "Invalid media cover image",
      });
    }
    if (meta.slugs.length > 1) {
      issues.push({
        severity: "info",
        entity: "media",
        recordSlugOrKey: srcPath,
        message: `Shared asset deduplication: referenced by ${meta.slugs.length} posts (${meta.slugs.join(", ")}) with alt texts [${meta.alts.join(" | ")}]. Uploaded once cleanly by SHA-256 + sourcePath.`,
      });
    }
  }

  const brandAssetSpecs: Array<{
    path: string;
    category: MediaAssetPreflight["usageCategory"];
    alt: string;
  }> = [
    {
      path: "/images/logo.png",
      category: "brand-asset",
      alt: "Talentwave Digital Primary Logo",
    },
    {
      path: "/images/logo-transparent-square.png",
      category: "brand-asset",
      alt: "Talentwave Digital Square Monogram",
    },
    {
      path: "/icon.png",
      category: "brand-asset",
      alt: "Talentwave Digital Site Icon",
    },
    {
      path: "/apple-icon.png",
      category: "brand-asset",
      alt: "Talentwave Digital Apple Touch Icon",
    },
    {
      path: "/icon.svg",
      category: "unsupported-brand-asset",
      alt: "SVG Favicon",
    },
    {
      path: "/favicon.ico",
      category: "unsupported-brand-asset",
      alt: "ICO Favicon",
    },
  ];
  const brandAssetFiles: MediaAssetPreflight[] = [];
  for (const spec of brandAssetSpecs) {
    const checked = await inspectMediaCandidate(
      publicAssetsDir,
      spec.path,
      spec.category,
      ["website-settings"],
      [spec.alt]
    );
    brandAssetFiles.push(checked);
    if (!checked.payloadValid && spec.category === "unsupported-brand-asset") {
      issues.push({
        severity: "info",
        entity: "media",
        recordSlugOrKey: spec.path,
        message: `Excluded intentionally from Payload Media migration (${checked.validationMessage}); PNG logo/icons are valid for WebsiteSettings.logo & favicon.`,
      });
    }
  }

  // 3. Validate BlogCategories (7)
  const seenCategorySlugs = new Set<string>();
  const plannedBlogCategories: DryRunReport["mappingPreview"]["plannedBlogCategories"] = [];
  for (const cat of snapshot.blogCategories) {
    validateKebabSlug(issues, "blog-categories", cat.slug);
    checkRequiredString(issues, "blog-categories", cat.slug, "name", cat.name);
    checkMaxLen(issues, "blog-categories", cat.slug, "name", cat.name, 80);
    checkMaxLen(
      issues,
      "blog-categories",
      cat.slug,
      "description",
      cat.description,
      320
    );
    if (seenCategorySlugs.has(cat.slug)) {
      issues.push({
        severity: "blocker",
        entity: "blog-categories",
        recordSlugOrKey: cat.slug,
        field: "slug",
        message: `Duplicate legacy category slug '${cat.slug}'.`,
      });
    }
    seenCategorySlugs.add(cat.slug);

    const existingId = await findExistingDocumentId(
      payload,
      "blog-categories",
      cat.id,
      cat.slug
    );
    plannedBlogCategories.push({
      legacyId: cat.id,
      slug: cat.slug,
      action: existingId ? "update" : "create",
    });
  }

  // 4. Validate Services (11)
  const serviceSlugs = new Set<string>(snapshot.services.map((s) => s.slug));
  const serviceSlugMap = new Map<string, string>();
  for (const s of snapshot.services) {
    serviceSlugMap.set(s.slug, `preview-service-${s.id}`);
  }

  const servicesByTargetStatus: Record<string, number> = {};
  const plannedServices: DryRunReport["mappingPreview"]["plannedServices"] = [];
  let sampleServicePreview: DryRunReport["lexicalPreviews"]["sampleService"] = null;
  let serviceLinksTotal = 0;
  let serviceLinksResolved = 0;
  const serviceLinksMissing: string[] = [];

  for (const svc of snapshot.services) {
    validateKebabSlug(issues, "services", svc.slug);
    const candidate = buildServicePayload(svc, payloadOwnerIds[0]);
    servicesByTargetStatus[candidate.editorialStatus] =
      (servicesByTargetStatus[candidate.editorialStatus] ?? 0) + 1;

    checkRequiredString(issues, "services", svc.slug, "title", candidate.title);
    checkMaxLen(issues, "services", svc.slug, "title", candidate.title, 140);
    checkMaxLen(
      issues,
      "services",
      svc.slug,
      "shortTitle",
      candidate.shortTitle,
      60
    );
    checkMaxLen(
      issues,
      "services",
      svc.slug,
      "category",
      candidate.category,
      80
    );
    checkMaxLen(
      issues,
      "services",
      svc.slug,
      "shortDescription",
      candidate.shortDescription,
      320
    );
    checkMaxLen(
      issues,
      "services",
      svc.slug,
      "heroSupportingCopy",
      candidate.heroSupportingCopy,
      600
    );
    checkMaxLen(issues, "services", svc.slug, "icon", candidate.icon, 60);

    for (const c of candidate.challenges) {
      checkMaxLen(issues, "services", svc.slug, "challenges.title", c.title, 140);
      checkMaxLen(issues, "services", svc.slug, "challenges.symptom", c.symptom, 140);
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "challenges.description",
        c.description,
        400
      );
    }
    for (const f of candidate.features) {
      checkMaxLen(issues, "services", svc.slug, "features.title", f.title, 120);
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "features.description",
        f.description,
        360
      );
    }
    for (const d of candidate.deliverables) {
      checkMaxLen(issues, "services", svc.slug, "deliverables.title", d.title, 140);
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "deliverables.description",
        d.description,
        400
      );
    }
    for (const st of candidate.processSteps) {
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "processSteps.stepNumber",
        st.stepNumber,
        20
      );
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "processSteps.title",
        st.title,
        120
      );
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "processSteps.tagline",
        st.tagline,
        140
      );
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "processSteps.description",
        st.description,
        360
      );
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "processSteps.outcome",
        st.outcome,
        300
      );
    }
    for (const b of candidate.benefits) {
      checkMaxLen(issues, "services", svc.slug, "benefits.title", b.title, 120);
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "benefits.description",
        b.description,
        320
      );
      checkMaxLen(
        issues,
        "services",
        svc.slug,
        "benefits.practicalValue",
        b.practicalValue,
        320
      );
    }
    for (const faq of candidate.faqs) {
      checkMaxLen(issues, "services", svc.slug, "faqs.question", faq.question, 220);
      checkMaxLen(issues, "services", svc.slug, "faqs.answer", faq.answer, 1200);
    }

    checkMaxLen(
      issues,
      "services",
      svc.slug,
      "seo.seoTitle",
      candidate.seo.seoTitle,
      100
    );
    checkMaxLen(
      issues,
      "services",
      svc.slug,
      "seo.metaDescription",
      candidate.seo.metaDescription,
      250
    );

    seoEntries.push({
      entity: "service",
      slugOrKey: svc.slug,
      seoTitleLength: candidate.seo.seoTitle.length,
      metaDescriptionLength: candidate.seo.metaDescription.length,
      seoKeywordsCount: candidate.seo.seoKeywords.length,
      proposedCanonicalUrl: candidate.seo.canonicalUrl,
      withinPayloadLimits:
        candidate.seo.seoTitle.length <= 100 &&
        candidate.seo.metaDescription.length <= 250,
    });

    const relResult = resolveRelatedIdsBySlugs(
      svc.relatedSlugs,
      serviceSlugMap,
      svc.slug
    );
    serviceLinksTotal += svc.relatedSlugs.length;
    serviceLinksResolved += relResult.resolvedIds.length;
    serviceLinksMissing.push(...relResult.missingSlugs);

    const existingId = await findExistingDocumentId(
      payload,
      "services",
      svc.id,
      svc.slug
    );
    plannedServices.push({
      legacyId: svc.id,
      slug: svc.slug,
      action: existingId ? "update" : "create",
    });

    if (!sampleServicePreview) {
      sampleServicePreview = {
        slug: svc.slug,
        fullDescriptionPreview: candidate.fullDescription.root.children,
      };
    }
  }

  // Note legacy Service unmapped gaps explicitly
  issues.push({
    severity: "info",
    entity: "services",
    recordSlugOrKey: "*",
    field: "featuredImage / capabilitiesSection / deliverablesSection",
    message:
      "Legacy services table contains no featuredImage column and no eyebrow/heading/description columns for capabilitiesSection or deliverablesSection; those fields remain empty cleanly.",
  });

  // 5. Validate BlogPosts (6)
  const blogSlugMap = new Map<string, string>();
  for (const p of snapshot.blogPosts) {
    blogSlugMap.set(p.slug, `preview-blog-${p.id}`);
  }

  const categoryEntries = snapshot.blogCategories.map((c) => ({
    id: `preview-cat-${c.id}`,
    name: c.name,
    slug: c.slug,
  }));

  const blogCategoryMatches: DryRunReport["relationshipReport"]["blogCategoryMatches"] = [];
  const blogsByTargetStatus: Record<string, number> = {};
  const plannedBlogPosts: DryRunReport["mappingPreview"]["plannedBlogPosts"] = [];
  let blogLinksTotal = 0;
  let blogLinksResolved = 0;
  const blogLinksMissing: string[] = [];
  let sampleBlogPreview: DryRunReport["lexicalPreviews"]["samplePublishedBlog"] = null;
  let draftPostSlug: string | null = null;
  let draftPostConfirmedDraft = false;

  for (const post of snapshot.blogPosts) {
    validateKebabSlug(issues, "blog-posts", post.slug);

    let resolvedCategoryId = "";
    try {
      resolvedCategoryId = resolveBlogCategoryId(categoryEntries, post.category);
      const matchedCat = snapshot.blogCategories.find(
        (c) => `preview-cat-${c.id}` === resolvedCategoryId
      );
      blogCategoryMatches.push({
        postSlug: post.slug,
        categoryName: post.category,
        matchedCategorySlug: matchedCat?.slug ?? "unknown",
      });
    } catch (err) {
      issues.push({
        severity: "blocker",
        entity: "blog-posts",
        recordSlugOrKey: post.slug,
        field: "category",
        message: err instanceof Error ? err.message : "Unmatched category",
      });
    }

    const { converted, data } = buildBlogPostPayload(
      post,
      resolvedCategoryId,
      `preview-media-${post.coverImage}`,
      payloadOwnerIds[0]
    );

    blogsByTargetStatus[data.editorialStatus] =
      (blogsByTargetStatus[data.editorialStatus] ?? 0) + 1;

    if (post.status === "DRAFT") {
      draftPostSlug = post.slug;
      draftPostConfirmedDraft =
        data.editorialStatus === "draft" &&
        data._status === "draft" &&
        data.publishedAt === undefined;
    }

    checkRequiredString(issues, "blog-posts", post.slug, "title", data.title);
    checkMaxLen(issues, "blog-posts", post.slug, "title", data.title, 180);
    checkRequiredString(issues, "blog-posts", post.slug, "excerpt", data.excerpt);
    checkMaxLen(issues, "blog-posts", post.slug, "excerpt", data.excerpt, 360);
    checkMaxLen(
      issues,
      "blog-posts",
      post.slug,
      "authorDisplayName",
      data.authorDisplayName,
      100
    );
    checkMaxLen(
      issues,
      "blog-posts",
      post.slug,
      "authorRole",
      data.authorRole,
      120
    );
    checkMaxLen(
      issues,
      "blog-posts",
      post.slug,
      "seo.seoTitle",
      data.seo.seoTitle,
      100
    );
    checkMaxLen(
      issues,
      "blog-posts",
      post.slug,
      "seo.metaDescription",
      data.seo.metaDescription,
      250
    );

    seoEntries.push({
      entity: "blog-post",
      slugOrKey: post.slug,
      seoTitleLength: data.seo.seoTitle.length,
      metaDescriptionLength: data.seo.metaDescription.length,
      seoKeywordsCount: 0,
      proposedCanonicalUrl: data.seo.canonicalUrl ?? null,
      withinPayloadLimits:
        data.seo.seoTitle.length <= 100 &&
        data.seo.metaDescription.length <= 250,
    });

    if (post.authorAvatar === null) {
      issues.push({
        severity: "info",
        entity: "blog-posts",
        recordSlugOrKey: post.slug,
        field: "authorAvatar",
        message: "Legacy authorAvatar is null; Payload Users/BlogPosts omits avatar.",
      });
    }
    if (post.publishedAtFormatted) {
      issues.push({
        severity: "info",
        entity: "blog-posts",
        recordSlugOrKey: post.slug,
        field: "publishedAtFormatted",
        message: `Display string '${post.publishedAtFormatted}' is omitted as formatting derives from publishedAt (${post.status === "DRAFT" ? "draft post has null publishedAt" : "ISO timestamp preserved"}).`,
      });
    }

    const relResult = resolveRelatedIdsBySlugs(
      post.relatedSlugs,
      blogSlugMap,
      post.slug
    );
    blogLinksTotal += post.relatedSlugs.length;
    blogLinksResolved += relResult.resolvedIds.length;
    blogLinksMissing.push(...relResult.missingSlugs);

    const existingId = await findExistingDocumentId(
      payload,
      "blog-posts",
      post.id,
      post.slug
    );
    plannedBlogPosts.push({
      legacyId: post.id,
      slug: post.slug,
      status: data.editorialStatus,
      action: existingId ? "update" : "create",
    });

    if (!sampleBlogPreview && data.editorialStatus === "published") {
      sampleBlogPreview = {
        slug: post.slug,
        tableOfContents: converted.tableOfContents,
        stats: converted.stats,
        lexicalRootChildrenPreview: converted.lexicalState.root.children.slice(0, 6),
      };
    }
  }

  // 6. Validate WebsiteSettings
  const wsData = buildWebsiteSettingsPayload(snapshot.siteSetting);
  checkRequiredString(
    issues,
    "website-settings",
    "general",
    "websiteName",
    wsData.websiteName
  );
  checkMaxLen(
    issues,
    "website-settings",
    "general",
    "defaultSeoTitle",
    wsData.defaultSeoTitle,
    100
  );
  checkMaxLen(
    issues,
    "website-settings",
    "general",
    "defaultSeoDescription",
    wsData.defaultSeoDescription,
    250
  );
  if (wsData.consultationUrl && validateSafeHref(wsData.consultationUrl) !== true) {
    issues.push({
      severity: "blocker",
      entity: "website-settings",
      recordSlugOrKey: "general",
      field: "consultationUrl",
      message: "Unsafe consultationUrl.",
    });
  }
  seoEntries.push({
    entity: "website-settings",
    slugOrKey: "general",
    seoTitleLength: wsData.defaultSeoTitle.length,
    metaDescriptionLength: wsData.defaultSeoDescription.length,
    seoKeywordsCount: 0,
    proposedCanonicalUrl: wsData.siteUrl ?? null,
    withinPayloadLimits:
      wsData.defaultSeoTitle.length <= 100 &&
      wsData.defaultSeoDescription.length <= 250,
  });

  issues.push({
    severity: "info",
    entity: "website-settings",
    recordSlugOrKey: "general",
    field: "footerText / defaultOgImage / emailLink / phoneLink",
    message:
      "Legacy site_settings JSON omits footerText and defaultOgImage (manual review / default copy recommended); derived mailto/tel links (emailLink/phoneLink) are computed cleanly by frontend.",
  });

  const blockers = issues.filter((i) => i.severity === "blocker");
  const allWithinPayloadLimits = seoEntries.every((e) => e.withinPayloadLimits);
  const allValidBlogCovers = blogCoverFiles.every((m) => m.payloadValid);

  const reportBase = {
    sourceCounts: {
      services: snapshot.services.length,
      serviceChallenges: snapshot.services.reduce(
        (acc, s) => acc + s.challenges.length,
        0
      ),
      serviceCapabilities: snapshot.services.reduce(
        (acc, s) => acc + s.capabilities.length,
        0
      ),
      serviceDeliverables: snapshot.services.reduce(
        (acc, s) => acc + s.deliverables.length,
        0
      ),
      serviceProcessSteps: snapshot.services.reduce(
        (acc, s) => acc + s.processSteps.length,
        0
      ),
      serviceReasons: snapshot.services.reduce(
        (acc, s) => acc + s.whyReasons.length,
        0
      ),
      serviceFaqs: snapshot.services.reduce((acc, s) => acc + s.faqs.length, 0),
      serviceRelatedLinks: serviceLinksTotal,
      blogPosts: snapshot.blogPosts.length,
      blogPostsPublished: snapshot.blogPosts.filter(
        (b) => b.status === "PUBLISHED"
      ).length,
      blogPostsDraft: snapshot.blogPosts.filter((b) => b.status === "DRAFT")
        .length,
      blogSections: snapshot.blogPosts.reduce(
        (acc, b) => acc + b.sections.length,
        0
      ),
      blogCategories: snapshot.blogCategories.length,
      blogRelatedLinks: blogLinksTotal,
      distinctBlogCoverImages: blogCoverFiles.length,
      siteSettings: snapshot.siteSetting ? 1 : 0,
      users: snapshot.users.length,
      inquiryLeads: snapshot.emptyTableCounts.inquiryLeads,
      mediaAssets: snapshot.emptyTableCounts.mediaAssets,
      auditLogs: snapshot.emptyTableCounts.auditLogs,
    },
    ownerStrategy: {
      legacyOwnerEmail: legacyOwner?.email ?? null,
      payloadOwnerCount: existingOwners.totalDocs,
      payloadOwnerIds,
      readyForExecution: existingOwners.totalDocs > 0,
      strategyNote:
        existingOwners.totalDocs > 0
          ? `Ready: Owner UUID ${payloadOwnerIds[0]} will be assigned as publishedBy & author fallback.`
          : "Provision OWNER cleanly via `npm run provision:owner` before executing Phase 3 writes. Legacy Argon2id passwordHash is never migrated.",
    },
    mediaReport: {
      blogCoverFiles,
      brandAssetFiles,
      totalBlogImageReferences: snapshot.blogPosts.length,
      uniqueBlogCoverFiles: blogCoverFiles.length,
      deduplicatedShareCount:
        snapshot.blogPosts.length - blogCoverFiles.length,
      allValidBlogCovers,
    },
    seoReport: {
      entries: seoEntries,
      maxServiceTitleLen: Math.max(
        0,
        ...seoEntries
          .filter((e) => e.entity === "service")
          .map((e) => e.seoTitleLength)
      ),
      maxServiceDescLen: Math.max(
        0,
        ...seoEntries
          .filter((e) => e.entity === "service")
          .map((e) => e.metaDescriptionLength)
      ),
      maxBlogTitleLen: Math.max(
        0,
        ...seoEntries
          .filter((e) => e.entity === "blog-post")
          .map((e) => e.seoTitleLength)
      ),
      maxBlogDescLen: Math.max(
        0,
        ...seoEntries
          .filter((e) => e.entity === "blog-post")
          .map((e) => e.metaDescriptionLength)
      ),
      allWithinPayloadLimits,
    },
    relationshipReport: {
      blogCategoryMatches,
      serviceRelatedLinks: {
        total: serviceLinksTotal,
        resolved: serviceLinksResolved,
        missing: serviceLinksMissing,
      },
      blogRelatedLinks: {
        total: blogLinksTotal,
        resolved: blogLinksResolved,
        missing: blogLinksMissing,
      },
    },
    editorialStatusCheck: {
      servicesByTargetStatus,
      blogsByTargetStatus,
      draftPostSlug,
      draftPostConfirmedDraft,
    },
    lexicalPreviews: {
      samplePublishedBlog: sampleBlogPreview,
      sampleService: sampleServicePreview,
    },
    mappingPreview: {
      passOrder: buildTwoPassMigrationOrder(),
      plannedBlogCategories,
      plannedServices,
      plannedBlogPosts,
      plannedMediaKeys: blogCoverFiles.map((m) =>
        buildMediaCacheKey(m.sourcePath, m.sha256)
      ),
    },
    issues,
    blockers,
    schemaCompatible:
      blockers.filter((b) => b.entity !== "users").length === 0 &&
      serviceSlugs.size === snapshot.services.length &&
      allWithinPayloadLimits &&
      allValidBlogCovers &&
      serviceLinksMissing.length === 0 &&
      blogLinksMissing.length === 0 &&
      draftPostConfirmedDraft,
  };

  // Strict mandatory dry-run guard: return without touching destination DB or filesystem
  if (!isExecuteMode) {
    const postCounts = await queryDestinationCounts(payload);
    return {
      mode: "dry-run",
      executedWrites: false,
      databases: {
        source: snapshot.sourceDatabaseName,
        destination: snapshot.destinationDatabaseName,
      },
      destinationPreStateCounts: preCounts,
      destinationPostStateCounts: postCounts,
      ...reportBase,
    };
  }

  // Execution mode: fail cleanly if any blocker (including missing Owner!) exists
  if (blockers.length > 0) {
    throw new Error(
      `Cannot execute migration: ${blockers.length} blocker(s) found (${blockers.map((b) => `${b.entity}:${b.recordSlugOrKey} ${b.message}`).join("; ")})`
    );
  }

  const ownerId = payloadOwnerIds[0];
  const manifestPath =
    options.manifestPath ||
    path.resolve(process.cwd(), ".migration-manifest.json");
  const manifest: LegacyMappingManifest = await loadMappingManifest(manifestPath);

  // Pass 1a: Upload/deduplicate validated Media assets
  const mediaIdBySourcePath = new Map<string, string>();
  for (const m of [...blogCoverFiles, ...brandAssetFiles]) {
    if (!m.payloadValid) {
      continue;
    }
    const cacheKey = buildMediaCacheKey(m.sourcePath, m.sha256);
    const existingMediaId =
      manifest.mediaByKey[cacheKey]?.payloadId ||
      (await findExistingMediaBySourceOrHash(payload, m.sourcePath, m.sha256));

    if (existingMediaId) {
      mediaIdBySourcePath.set(m.sourcePath, existingMediaId);
      continue;
    }

    const buf = await fs.readFile(m.diskPath);
    const createdMedia = await payload.create({
      collection: "media",
      data: {
        altText: m.selectedAltText,
        sourcePath: m.sourcePath,
      },
      file: {
        data: buf,
        mimetype: m.mimeType || "application/octet-stream",
        name: path.basename(m.diskPath),
        size: buf.length,
      },
      overrideAccess: true,
      context: { skipAudit: true },
    });
    const newId = String(createdMedia.id);
    mediaIdBySourcePath.set(m.sourcePath, newId);
    manifest.mediaByKey[cacheKey] = {
      sourcePath: m.sourcePath,
      sha256: m.sha256,
      payloadId: newId,
      filename: path.basename(m.diskPath),
      updatedAt: new Date().toISOString(),
    };
    await saveMappingManifest(manifestPath, manifest);
  }

  // Pass 1b: BlogCategories
  const categoryListForLookup: Array<{ id: string; name: string; slug: string }> = [];
  for (const cat of snapshot.blogCategories) {
    const existingId =
      manifest.blogCategories[cat.id]?.payloadId ||
      (await findExistingDocumentId(payload, "blog-categories", cat.id, cat.slug));

    const payloadDoc = existingId
      ? await payload.update({
          collection: "blog-categories",
          id: existingId,
          data: {
            name: cat.name,
            slug: cat.slug,
            legacyId: cat.id,
            description: cat.description ?? undefined,
            sortOrder: cat.orderIndex,
          },
          overrideAccess: true,
          context: { skipAudit: true },
        })
      : await payload.create({
          collection: "blog-categories",
          data: {
            name: cat.name,
            slug: cat.slug,
            legacyId: cat.id,
            description: cat.description ?? undefined,
            sortOrder: cat.orderIndex,
          },
          overrideAccess: true,
          context: { skipAudit: true },
        });

    const catUuid = String(payloadDoc.id);
    categoryListForLookup.push({ id: catUuid, name: cat.name, slug: cat.slug });
    manifest.blogCategories[cat.id] = {
      legacyId: cat.id,
      payloadId: catUuid,
      slug: cat.slug,
      updatedAt: new Date().toISOString(),
    };
    await saveMappingManifest(manifestPath, manifest);
  }

  // Pass 1c: Services (without relatedServices)
  const actualServiceSlugMap = new Map<string, string>();
  for (const svc of snapshot.services) {
    const svcData = buildServicePayload(svc, ownerId);
    const existingId =
      manifest.services[svc.id]?.payloadId ||
      (await findExistingDocumentId(payload, "services", svc.id, svc.slug));

    const saved = existingId
      ? await payload.update({
          collection: "services",
          id: existingId,
          data: svcData,
          overrideAccess: true,
          context: { skipAudit: true, skipWorkflowCheck: true },
        })
      : await payload.create({
          collection: "services",
          data: svcData,
          overrideAccess: true,
          context: { skipAudit: true, skipWorkflowCheck: true },
        });

    const svcUuid = String(saved.id);
    actualServiceSlugMap.set(svc.slug, svcUuid);
    manifest.services[svc.id] = {
      legacyId: svc.id,
      payloadId: svcUuid,
      slug: svc.slug,
      updatedAt: new Date().toISOString(),
    };
    await saveMappingManifest(manifestPath, manifest);
  }

  // Pass 1d: BlogPosts (without relatedPosts)
  const actualBlogSlugMap = new Map<string, string>();
  for (const post of snapshot.blogPosts) {
    const catUuid = resolveBlogCategoryId(categoryListForLookup, post.category);
    const mediaUuid = mediaIdBySourcePath.get(post.coverImage);
    const { data: postData } = buildBlogPostPayload(
      post,
      catUuid,
      mediaUuid,
      ownerId
    );
    const existingId =
      manifest.blogPosts[post.id]?.payloadId ||
      (await findExistingDocumentId(payload, "blog-posts", post.id, post.slug));

    const saved = existingId
      ? await payload.update({
          collection: "blog-posts",
          id: existingId,
          data: postData,
          overrideAccess: true,
          context: { skipAudit: true, skipWorkflowCheck: true },
        })
      : await payload.create({
          collection: "blog-posts",
          data: postData,
          overrideAccess: true,
          context: { skipAudit: true, skipWorkflowCheck: true },
        });

    const postUuid = String(saved.id);
    actualBlogSlugMap.set(post.slug, postUuid);
    manifest.blogPosts[post.id] = {
      legacyId: post.id,
      payloadId: postUuid,
      slug: post.slug,
      updatedAt: new Date().toISOString(),
    };
    await saveMappingManifest(manifestPath, manifest);
  }

  // Pass 1e: WebsiteSettings
  const logoId = mediaIdBySourcePath.get("/images/logo.png");
  const faviconId = mediaIdBySourcePath.get("/icon.png");
  await payload.updateGlobal({
    slug: "website-settings",
    data: {
      ...wsData,
      ...(logoId ? { logo: logoId } : {}),
      ...(faviconId ? { favicon: faviconId } : {}),
    },
    overrideAccess: true,
    context: { skipAudit: true },
  });

  // Pass 2: Cross-entity slug relationships
  for (const svc of snapshot.services) {
    const svcUuid = actualServiceSlugMap.get(svc.slug);
    if (!svcUuid) continue;
    const { resolvedIds } = resolveRelatedIdsBySlugs(
      svc.relatedSlugs,
      actualServiceSlugMap,
      svc.slug
    );
    await payload.update({
      collection: "services",
      id: svcUuid,
      data: { relatedServices: resolvedIds },
      overrideAccess: true,
      context: { skipAudit: true, skipWorkflowCheck: true },
    });
  }

  for (const post of snapshot.blogPosts) {
    const postUuid = actualBlogSlugMap.get(post.slug);
    if (!postUuid) continue;
    const { resolvedIds } = resolveRelatedIdsBySlugs(
      post.relatedSlugs,
      actualBlogSlugMap,
      post.slug
    );
    await payload.update({
      collection: "blog-posts",
      id: postUuid,
      data: { relatedPosts: resolvedIds },
      overrideAccess: true,
      context: { skipAudit: true, skipWorkflowCheck: true },
    });
  }

  const postCounts = await queryDestinationCounts(payload);
  return {
    mode: "execute",
    executedWrites: true,
    databases: {
      source: snapshot.sourceDatabaseName,
      destination: snapshot.destinationDatabaseName,
    },
    destinationPreStateCounts: preCounts,
    destinationPostStateCounts: postCounts,
    ...reportBase,
  };
}
