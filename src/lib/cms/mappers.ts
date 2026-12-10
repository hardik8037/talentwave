import { siteConfig, type SiteConfig } from "../../config/site";
import {
  BLOG_CATEGORIES,
  type BlogArticle,
  type BlogArticleSection,
  type BlogCategory,
  type BlogFaqItem,
} from "../../data/blog";
import { type ServiceCategory } from "../../data/navigation";
import { SERVICES_DATA, type ServiceItemData } from "../../data/services";
import mediaManifest from "./media-manifest.json";
import type {
  CmsAeo,
  CmsBlogCategory,
  CmsBlogPost,
  CmsLexicalNode,
  CmsLexicalState,
  CmsMedia,
  CmsPage,
  CmsPageHeroConfig,
  CmsPageLegalMeta,
  CmsPageSectionBlock,
  CmsSeo,
  CmsService,
  CmsWebsiteSettings,
} from "./schemas";

interface MediaManifestShape {
  syncedAt?: string | null;
  entries?: Record<
    string,
    {
      localPath?: string;
    }
  >;
}

const typedMediaManifest = mediaManifest as MediaManifestShape;

export interface CmsAeoReference {
  label: string;
  url: string;
}

export interface CmsAeoData {
  contentType: string | null;
  directAnswer: string | null;
  keyTakeaways: string[];
  reviewedBy: string | null;
  lastVerifiedAt: string | null;
  references: CmsAeoReference[];
}

export interface CmsNavDropdownItem {
  label: string;
  href: string;
  description: string | null;
  badge: string | null;
}

export interface CmsHeaderNavItem {
  label: string;
  href: string;
  navType: "link" | "services-megamenu" | "dropdown";
  external: boolean;
  dropdownItems: CmsNavDropdownItem[];
}

export interface CmsFooterColumn {
  heading: string;
  links: Array<{
    label: string;
    href: string;
    external: boolean;
  }>;
}

export interface CmsNavigationConfig {
  headerNavItems: CmsHeaderNavItem[];
  headerCta: {
    label: string;
    href: string;
  };
  footerColumns: CmsFooterColumn[];
}

export interface CmsMappedService extends ServiceItemData {
  cmsId?: string;
  updatedAt?: string | null;
  publishedAt?: string | null;
  cmsSeo?: CmsSeo | null;
  aeo?: CmsAeoData | null;
  fullDescriptionLexical?: CmsLexicalState | null;
}

export interface CmsMappedBlogArticle extends BlogArticle {
  lexicalContent?: CmsLexicalState | null;
  seoMeta?: CmsSeo | null;
  aeo?: CmsAeoData | null;
  tags?: string[];
}

export interface CmsBlogCategoryItem {
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
}

export interface CmsMappedSiteConfig extends SiteConfig {
  logoUrl: string;
  logoAlt: string;
  faviconUrl: string;
  footerText: string | null;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  defaultOgImageUrl: string | null;
  defaultTwitterHandle: string | null;
  llmsSummary: string | null;
  navigation: CmsNavigationConfig;
}

export interface CmsMappedPage {
  id: string;
  title: string;
  slug: string;
  pageTemplate: CmsPage["pageTemplate"];
  summary: string | null;
  isPublished: boolean;
  publishedAt: string | null;
  updatedAt: string | null;
  heroConfig: CmsPageHeroConfig | null;
  legalMeta: CmsPageLegalMeta | null;
  contentLexical: CmsLexicalState | null;
  sections: CmsPageSectionBlock[];
  aeo: CmsAeoData | null;
  seoMeta: CmsSeo | null;
}

const DEFAULT_CAPABILITIES_COPY = {
  eyebrow: "OUR SOLUTION",
  heading: "Connected capabilities engineered for measurable business growth.",
  description:
    "Structured systems combining strategy, creative craft, and accountable execution.",
};

const DEFAULT_DELIVERABLES_COPY = {
  eyebrow: "WHAT WE DELIVER",
  heading: "Concrete, verifiable assets delivered across your engagement.",
  description:
    "Every engagement produces durable documentation, tracking clarity, and assets owned by your team.",
};

const SOCIAL_LABEL_MAP: Record<string, string> = {
  linkedin: "LinkedIn",
  x: "X",
  github: "GitHub",
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
};

const BLOG_CATEGORY_ALLOWLIST = new Set<string>(
  BLOG_CATEGORIES.filter((c) => c !== "All Articles")
);

function nonEmpty(value: string | null | undefined): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeServiceCategory(
  value: string | null | undefined
): ServiceItemData["category"] {
  if (
    value === "Growth & Performance" ||
    value === "Creative & Engineering" ||
    value === "Automation & Lifecycle"
  ) {
    return value;
  }
  return "Growth & Performance";
}

function normalizeBlogCategory(
  value: string | null | undefined
): BlogArticle["category"] {
  if (value && BLOG_CATEGORY_ALLOWLIST.has(value)) {
    return value as BlogArticle["category"];
  }
  return "Digital Marketing";
}

function normalizePhoneLink(rawPhone: string | null | undefined): string {
  const digits = (rawPhone || "").replace(/[^\d+]/g, "");
  if (!digits) {
    return siteConfig.contact.phoneLink;
  }
  if (digits.startsWith("+")) {
    return `tel:${digits}`;
  }
  if (digits.length === 10) {
    return `tel:+91${digits}`;
  }
  return `tel:+${digits}`;
}

/**
 * Validates public href targets (`/...`, `#...`, `http://`, `https://`, `mailto:`, `tel:`),
 * rejecting `javascript:`, `data:`, and protocol-relative `//` URLs.
 */
export function sanitizeCmsHref(rawHref: string | null | undefined): string | null {
  const candidate = nonEmpty(rawHref);
  if (!candidate) {
    return null;
  }
  if (candidate.startsWith("#")) {
    return candidate;
  }
  if (candidate.startsWith("/") && !candidate.startsWith("//")) {
    return candidate;
  }
  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return candidate;
    }
    return null;
  } catch {
    return null;
  }
}

function mapCmsAeo(raw: CmsAeo | null | undefined): CmsAeoData | null {
  if (!raw) {
    return null;
  }
  const directAnswer = nonEmpty(raw.directAnswer) ?? null;
  const keyTakeaways = (raw.keyTakeaways ?? [])
    .map((item) => nonEmpty(item?.text))
    .filter((t): t is string => Boolean(t));
  const references = (raw.references ?? [])
    .map((ref) => {
      const label = nonEmpty(ref?.label);
      const url = sanitizeCmsHref(ref?.url);
      if (!label || !url) {
        return null;
      }
      return { label, url };
    })
    .filter((r): r is CmsAeoReference => r !== null);

  return {
    contentType: nonEmpty(raw.contentType) ?? null,
    directAnswer,
    keyTakeaways,
    reviewedBy: nonEmpty(raw.reviewedBy) ?? null,
    lastVerifiedAt: nonEmpty(raw.lastVerifiedAt) ?? null,
    references,
  };
}

/**
 * Formats an ISO date string into deterministic UTC display formatting (`November 15, 2026`).
 */
export function formatCmsDateUtc(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return "";
  }
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

/**
 * Resolves a Payload Media relation or URL string into a clean HTTP/HTTPS or local path URL.
 */
export function resolveCmsMediaUrl(
  media: string | CmsMedia | null | undefined,
  cmsOrigin: string,
  fallbackPath = ""
): string {
  if (!media) {
    return fallbackPath;
  }

  const manifestEntries = typedMediaManifest.entries;
  if (typeof media === "string") {
    const byId = manifestEntries?.[media]?.localPath;
    return byId || fallbackPath;
  }

  const manifestMatch =
    manifestEntries?.[String(media.id)]?.localPath ??
    (typeof media.sha256 === "string"
      ? manifestEntries?.[`sha256:${media.sha256}`]?.localPath
      : undefined) ??
    (typeof media.sourcePath === "string"
      ? manifestEntries?.[`source:${media.sourcePath}`]?.localPath
      : undefined);

  if (manifestMatch) {
    return manifestMatch;
  }

  const candidate = nonEmpty(media.url) ?? nonEmpty(media.sourcePath);
  if (!candidate) {
    return fallbackPath;
  }

  if (candidate.startsWith("http://") || candidate.startsWith("https://")) {
    return candidate;
  }

  if (candidate.startsWith("/api/media/")) {
    return `${cmsOrigin.replace(/\/+$/, "")}${candidate}`;
  }

  if (candidate.startsWith("/")) {
    return candidate;
  }

  return fallbackPath;
}

function extractPlainTextFromLexicalNode(node: CmsLexicalNode): string {
  if (node.type === "text" && typeof node.text === "string") {
    return node.text;
  }
  if (!Array.isArray(node.children)) {
    return "";
  }
  return node.children.map(extractPlainTextFromLexicalNode).join("");
}

/**
 * Derives fallback flat sections from Lexical AST so legacy-shaped BlogArticle consumers keep working.
 */
function extractLegacySectionsFromLexical(
  lexical: CmsLexicalState | null | undefined
): { introduction: string; sections: BlogArticleSection[] } {
  const nodes = lexical?.root?.children;
  if (!Array.isArray(nodes) || nodes.length === 0) {
    return { introduction: "", sections: [] };
  }

  const introParagraphs: string[] = [];
  const sections: BlogArticleSection[] = [];
  let currentSection: BlogArticleSection | null = null;
  let pendingAnchorId: string | null = null;

  for (const node of nodes) {
    if (node.type === "block" && node.fields?.blockType === "sectionAnchor") {
      const rawId =
        typeof node.fields.anchorId === "string" ? node.fields.anchorId : "";
      if (rawId) {
        pendingAnchorId = rawId;
      }
      continue;
    }

    if (node.type === "heading" && node.tag === "h2") {
      const headingText = extractPlainTextFromLexicalNode(node).trim();
      const id =
        pendingAnchorId ||
        headingText
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") ||
        `section-${sections.length + 1}`;
      pendingAnchorId = null;
      currentSection = {
        id,
        heading: headingText,
        paragraphs: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (!currentSection) {
      if (node.type === "paragraph") {
        const text = extractPlainTextFromLexicalNode(node).trim();
        if (text) {
          introParagraphs.push(text);
        }
      }
      continue;
    }

    if (node.type === "paragraph") {
      const text = extractPlainTextFromLexicalNode(node).trim();
      if (text) {
        currentSection.paragraphs.push(text);
      }
    } else if (node.type === "quote") {
      const text = extractPlainTextFromLexicalNode(node).trim();
      if (text) {
        currentSection.quote = text;
      }
    } else if (node.type === "list" && Array.isArray(node.children)) {
      const items = node.children
        .map((item) => extractPlainTextFromLexicalNode(item).trim())
        .filter(Boolean);
      if (items.length > 0) {
        currentSection.bulletPoints = [
          ...(currentSection.bulletPoints ?? []),
          ...items,
        ];
      }
    } else if (node.type === "block" && node.fields?.blockType === "callout") {
      const body =
        typeof node.fields.body === "string" ? node.fields.body.trim() : "";
      if (body) {
        currentSection.keyTakeaway = body;
      }
    }
  }

  return {
    introduction: introParagraphs.join(" "),
    sections,
  };
}

/**
 * Maps a Payload `services` document to `CmsMappedService` (`ServiceItemData` compatible),
 * filling missing `capabilitiesSection` / `deliverablesSection` headers safely.
 */
export function mapCmsServiceToServiceItem(
  doc: CmsService,
  allServicesLookup?: Map<string, CmsService>
): CmsMappedService {
  const staticFallback = SERVICES_DATA[doc.slug];

  const capabilitiesFallback = {
    eyebrow:
      staticFallback?.solution.eyebrow ?? DEFAULT_CAPABILITIES_COPY.eyebrow,
    heading:
      staticFallback?.solution.heading ??
      `${doc.title}: Core Capabilities`,
    description:
      staticFallback?.solution.description ??
      DEFAULT_CAPABILITIES_COPY.description,
  };

  const deliverablesFallback = {
    eyebrow:
      staticFallback?.deliverables.eyebrow ??
      DEFAULT_DELIVERABLES_COPY.eyebrow,
    heading:
      staticFallback?.deliverables.heading ??
      DEFAULT_DELIVERABLES_COPY.heading,
    description:
      staticFallback?.deliverables.description ??
      DEFAULT_DELIVERABLES_COPY.description,
  };

  const resolvedRelatedServices = (doc.relatedServices ?? [])
    .map((rel) => {
      if (typeof rel === "string") {
        const matched = allServicesLookup?.get(rel);
        if (!matched) {
          return null;
        }
        return {
          slug: matched.slug,
          title: matched.title,
          category: matched.category || "Growth & Performance",
          description: matched.shortDescription,
        };
      }
      return {
        slug: rel.slug,
        title: rel.title,
        category: rel.category || "Growth & Performance",
        description: rel.shortDescription || "",
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  return {
    slug: doc.slug,
    category: normalizeServiceCategory(doc.category),
    categoryNumber: doc.categoryNumber || "01",
    serviceNumber: doc.serviceNumber || "01",
    title: doc.title,
    shortTitle: doc.shortTitle || doc.title,
    positioningStatement: doc.shortDescription,
    heroSupportingCopy:
      nonEmpty(doc.heroSupportingCopy) ?? doc.shortDescription,
    heroCapabilities: (doc.heroCapabilities ?? [])
      .map((item) => item.capability)
      .filter(Boolean),
    visualIdentity: {
      accentColor: nonEmpty(doc.visualIdentity?.accentColor) ?? "#0CC0FD",
      ambientGlow:
        nonEmpty(doc.visualIdentity?.ambientGlow) ??
        "rgba(12, 192, 253, 0.15)",
      iconType: nonEmpty(doc.icon) ?? "Layers",
      diagramType: doc.visualIdentity?.diagramType ?? "funnel",
    },
    businessChallenges: {
      eyebrow:
        nonEmpty(doc.challengesSection?.eyebrow) ?? "THE BUSINESS CHALLENGE",
      heading:
        nonEmpty(doc.challengesSection?.heading) ??
        staticFallback?.businessChallenges.heading ??
        `Key operational challenges solved by ${doc.title}`,
      description:
        nonEmpty(doc.challengesSection?.description) ??
        staticFallback?.businessChallenges.description ??
        doc.shortDescription,
      challenges: (doc.challenges ?? []).map((item) => ({
        title: item.title,
        description: item.description,
        symptom: item.symptom,
      })),
    },
    solution: {
      eyebrow:
        nonEmpty(doc.capabilitiesSection?.eyebrow) ??
        capabilitiesFallback.eyebrow,
      heading:
        nonEmpty(doc.capabilitiesSection?.heading) ??
        capabilitiesFallback.heading,
      description:
        nonEmpty(doc.capabilitiesSection?.description) ??
        capabilitiesFallback.description,
      capabilities: (doc.features ?? []).map((item) => ({
        title: item.title,
        description: item.description,
        tags: (item.tags ?? []).map((t) => t.tag).filter(Boolean),
      })),
    },
    deliverables: {
      eyebrow:
        nonEmpty(doc.deliverablesSection?.eyebrow) ??
        deliverablesFallback.eyebrow,
      heading:
        nonEmpty(doc.deliverablesSection?.heading) ??
        deliverablesFallback.heading,
      description:
        nonEmpty(doc.deliverablesSection?.description) ??
        deliverablesFallback.description,
      items: (doc.deliverables ?? []).map((item) => ({
        title: item.title,
        category: item.category || "Core Deliverable",
        description: item.description,
        format: item.format || "Production Asset",
        items: (item.items ?? []).map((sub) => sub.item).filter(Boolean),
      })),
    },
    approach: {
      eyebrow: nonEmpty(doc.approachSection?.eyebrow) ?? "OUR APPROACH",
      heading:
        nonEmpty(doc.approachSection?.heading) ??
        staticFallback?.approach.heading ??
        "How we execute with precision.",
      description:
        nonEmpty(doc.approachSection?.description) ??
        staticFallback?.approach.description ??
        "",
      steps: (doc.processSteps ?? []).map((step) => ({
        step: step.stepNumber,
        title: step.title,
        tagline: step.tagline || "",
        description: step.description,
        outcome: step.outcome || "",
      })),
    },
    whyTalentwave: {
      eyebrow: nonEmpty(doc.whySection?.eyebrow) ?? "WHY TALENTWAVE",
      heading:
        nonEmpty(doc.whySection?.heading) ??
        staticFallback?.whyTalentwave.heading ??
        `Built for ${doc.title} advantage.`,
      description:
        nonEmpty(doc.whySection?.description) ??
        staticFallback?.whyTalentwave.description ??
        "",
      reasons: (doc.benefits ?? []).map((benefit) => ({
        title: benefit.title,
        description: benefit.description,
        practicalValue: benefit.practicalValue || "",
      })),
    },
    faqs: {
      eyebrow: nonEmpty(doc.faqsSection?.eyebrow) ?? "FREQUENT QUESTIONS",
      heading:
        nonEmpty(doc.faqsSection?.heading) ??
        staticFallback?.faqs.heading ??
        `${doc.title} FAQs`,
      items: (doc.faqs ?? []).map((faq) => ({
        question: faq.question,
        answer: faq.answer,
      })),
    },
    seo: {
      title:
        nonEmpty(doc.seo?.seoTitle) ?? `${doc.title} — Talentwave Digital`,
      description:
        nonEmpty(doc.seo?.metaDescription) ??
        nonEmpty(doc.heroSupportingCopy) ??
        doc.shortDescription,
      keywords: (doc.seo?.seoKeywords ?? [])
        .map((k) => k.keyword)
        .filter(Boolean),
    },
    relatedServices: resolvedRelatedServices,
    cmsId: String(doc.id),
    updatedAt: nonEmpty(doc.updatedAt) ?? null,
    publishedAt: nonEmpty(doc.publishedAt) ?? null,
    cmsSeo: doc.seo ?? null,
    aeo: mapCmsAeo(doc.aeo),
    fullDescriptionLexical: doc.fullDescription ?? null,
  };
}

/**
 * Groups mapped services into the 3 navigation pillars (`Growth & Performance`, `Creative & Engineering`, `Automation & Lifecycle`).
 */
export function buildServiceCategoriesFromCms(
  services: CmsMappedService[]
): ServiceCategory[] {
  const orderedCategories: ServiceItemData["category"][] = [
    "Growth & Performance",
    "Creative & Engineering",
    "Automation & Lifecycle",
  ];

  const grouped = new Map<ServiceItemData["category"], ServiceItemData[]>();
  for (const cat of orderedCategories) {
    grouped.set(cat, []);
  }
  for (const svc of services) {
    const list = grouped.get(svc.category) ?? [];
    list.push(svc);
    grouped.set(svc.category, list);
  }

  return orderedCategories
    .map((category) => ({
      category,
      items: (grouped.get(category) ?? []).map((svc) => ({
        title: svc.title,
        href: `/services/${svc.slug}`,
        description: svc.positioningStatement,
        ...(svc.slug === "web-development" ? { badge: "Core" } : {}),
        ...(svc.slug === "ai-workflow-automation" ? { badge: "New" } : {}),
      })),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * Maps a Payload `blog-posts` document into `CmsMappedBlogArticle` (`BlogArticle` compatible).
 */
export function mapCmsBlogPostToArticle(
  doc: CmsBlogPost,
  cmsOrigin: string,
  allPostsLookup?: Map<string, CmsBlogPost>,
  allCategoriesLookup?: Map<string, CmsBlogCategory>
): CmsMappedBlogArticle {
  const categoryName =
    typeof doc.category === "string"
      ? allCategoriesLookup?.get(doc.category)?.name
      : doc.category.name;

  const readingMinutes =
    typeof doc.readingTime === "number" && doc.readingTime > 0
      ? Math.round(doc.readingTime)
      : 5;

  const isPublished =
    doc.editorialStatus === "published" && doc._status !== "draft";

  const publishedAtIso = doc.publishedAt || doc.createdAt || "";
  const updatedAtIso = doc.updatedAt || undefined;

  const tableOfContents = (doc.tableOfContents ?? []).map((item) => ({
    id: item.anchorId,
    label: item.label,
  }));

  const derived = extractLegacySectionsFromLexical(doc.content);

  const relatedSlugs = (doc.relatedPosts ?? [])
    .map((rel) => {
      if (typeof rel === "string") {
        const matched = allPostsLookup?.get(rel);
        if (
          !matched ||
          matched.editorialStatus !== "published" ||
          matched._status === "draft"
        ) {
          return null;
        }
        return matched.slug;
      }
      if (
        (rel.editorialStatus !== undefined &&
          rel.editorialStatus !== "published") ||
        rel._status === "draft"
      ) {
        return null;
      }
      return rel.slug;
    })
    .filter((slug): slug is string => Boolean(slug));

  const coverImageMedia =
    typeof doc.featuredImage === "object" ? doc.featuredImage : null;
  const isCoverDecorative = coverImageMedia?.isDecorative === true;
  const coverImageAlt = isCoverDecorative
    ? ""
    : nonEmpty(coverImageMedia?.altText) ?? doc.title;

  const authorImageMedia =
    doc.authorImage && typeof doc.authorImage === "object"
      ? doc.authorImage
      : null;
  const authorImage = resolveCmsMediaUrl(doc.authorImage, cmsOrigin, "");
  const authorName =
    nonEmpty(doc.authorDisplayName) ?? "Talentwave Editorial Team";
  const authorImageAlt = authorImage
    ? authorImageMedia?.isDecorative === true
      ? ""
      : nonEmpty(authorImageMedia?.altText) ?? authorName
    : undefined;

  const faqs: BlogFaqItem[] = (doc.faqs ?? [])
    .filter(
      (item) =>
        typeof item.question === "string" &&
        item.question.trim().length > 0 &&
        typeof item.answer === "string" &&
        item.answer.trim().length > 0
    )
    .map((item) => ({
      question: item.question.trim(),
      answer: item.answer.trim(),
    }));

  return {
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt,
    category: normalizeBlogCategory(categoryName),
    author: {
      name: authorName,
      role: nonEmpty(doc.authorRole),
      bio: nonEmpty(doc.authorBio),
      image: authorImage || undefined,
      imageAlt: authorImageAlt,
      profileUrl: nonEmpty(doc.authorProfileUrl),
    },
    publishedAt: publishedAtIso,
    publishedAtFormatted: formatCmsDateUtc(publishedAtIso),
    updatedAt: updatedAtIso,
    updatedAtFormatted: updatedAtIso ? formatCmsDateUtc(updatedAtIso) : undefined,
    readingTime: `${readingMinutes} min read`,
    coverImage: resolveCmsMediaUrl(
      doc.featuredImage,
      cmsOrigin,
      "/images/hero-fallback/stage-0-sculpture.webp"
    ),
    coverImageAlt,
    isCoverDecorative,
    featured: doc.featured === true,
    isPublished,
    isDraft: !isPublished,
    introduction: derived.introduction || doc.excerpt,
    tableOfContents,
    sections: derived.sections,
    faqs: faqs.length > 0 ? faqs : undefined,
    relatedSlugs,
    lexicalContent: doc.content ?? null,
    seoMeta: doc.seo ?? null,
    aeo: mapCmsAeo(doc.aeo),
    tags: (doc.tags ?? []).map((t) => t.tag).filter(Boolean),
  };
}

/**
 * Selects related published articles from an already-filtered list using `relatedSlugs` first, then same category.
 */
export function getRelatedArticlesFromList<T extends BlogArticle>(
  articles: T[],
  currentSlug: string,
  relatedSlugs?: string[],
  limit = 2
): T[] {
  const candidates = articles.filter(
    (a) => a.slug !== currentSlug && a.isPublished
  );
  if (candidates.length === 0) {
    return [];
  }

  const picked: T[] = [];
  const usedSlugs = new Set<string>();

  for (const slug of relatedSlugs ?? []) {
    const match = candidates.find((a) => a.slug === slug && !usedSlugs.has(a.slug));
    if (match) {
      picked.push(match);
      usedSlugs.add(match.slug);
    }
    if (picked.length >= limit) {
      return picked;
    }
  }

  const current = articles.find((a) => a.slug === currentSlug);
  for (const candidate of candidates) {
    if (usedSlugs.has(candidate.slug)) continue;
    if (!current || candidate.category === current.category) {
      picked.push(candidate);
      usedSlugs.add(candidate.slug);
      if (picked.length >= limit) return picked;
    }
  }

  for (const candidate of candidates) {
    if (usedSlugs.has(candidate.slug)) continue;
    picked.push(candidate);
    usedSlugs.add(candidate.slug);
    if (picked.length >= limit) break;
  }

  return picked;
}

/**
 * Maps Payload `blog-categories` docs into ordered UI tabs (`"All Articles"` + sorted CMS categories).
 */
export function mapCmsCategoriesToFilterTabs(
  categories: CmsBlogCategory[]
): {
  filterLabels: BlogCategory[];
  items: CmsBlogCategoryItem[];
} {
  const sorted = [...categories].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );
  const labels: string[] = ["All Articles"];
  for (const cat of sorted) {
    if (!labels.includes(cat.name)) {
      labels.push(cat.name);
    }
  }

  return {
    filterLabels: labels as BlogCategory[],
    items: sorted.map((cat) => ({
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? null,
      sortOrder: cat.sortOrder ?? 0,
    })),
  };
}

/**
 * Maps Payload `website-settings` global into `CmsMappedSiteConfig` (`SiteConfig` compatible).
 */
export function mapCmsWebsiteSettingsToSiteConfig(
  doc: CmsWebsiteSettings,
  cmsOrigin: string
): CmsMappedSiteConfig {
  const name = nonEmpty(doc.websiteName) ?? siteConfig.name;
  const email = nonEmpty(doc.contactEmail) ?? siteConfig.contact.email;
  const phoneDisplay = nonEmpty(doc.phoneNumber) ?? siteConfig.contact.phoneDisplay;
  const rawPhone = nonEmpty(doc.rawPhoneNumber) ?? siteConfig.contact.phone;
  const address = nonEmpty(doc.address) ?? siteConfig.contact.address;
  const mapsUrl = nonEmpty(doc.mapsUrl) ?? siteConfig.contact.mapsUrl;

  const mappedSocial = (doc.socialLinks ?? []).map((item) => ({
    label: SOCIAL_LABEL_MAP[item.platform] ?? item.platform,
    href: item.url,
    isVerified: item.isVerified !== false,
  }));

  const mappedLegal = (doc.legalLinks ?? []).map((item) => ({
    label: item.label,
    href: item.href,
  }));

  const logoUrl = resolveCmsMediaUrl(doc.logo, cmsOrigin, "/images/logo.png");
  const logoAlt =
    (typeof doc.logo === "object" && doc.logo
      ? nonEmpty(doc.logo.altText)
      : undefined) ?? `${name} Logo`;
  const faviconUrl = resolveCmsMediaUrl(doc.favicon, cmsOrigin, "/icon.png");
  const defaultOgImageUrl = resolveCmsMediaUrl(
    doc.defaultOgImage,
    cmsOrigin,
    ""
  );

  return {
    name,
    shortName: nonEmpty(doc.shortName) ?? siteConfig.shortName,
    tagline: nonEmpty(doc.tagline) ?? siteConfig.tagline,
    description: nonEmpty(doc.siteDescription) ?? siteConfig.description,
    url: nonEmpty(doc.siteUrl) ?? siteConfig.url,
    availability: {
      badgeText: nonEmpty(doc.availabilityBadge) ?? siteConfig.availability.badgeText,
      intakeNotice:
        nonEmpty(doc.availability?.intakeNotice) ??
        siteConfig.availability.intakeNotice,
      statusText:
        nonEmpty(doc.availability?.statusText) ??
        siteConfig.availability.statusText,
      isAcceptingClients:
        doc.availability?.isAcceptingClients ??
        siteConfig.availability.isAcceptingClients,
    },
    studio: {
      timezone: nonEmpty(doc.studio?.timezone) ?? siteConfig.studio.timezone,
      timezoneLabel:
        nonEmpty(doc.studio?.timezoneLabel) ?? siteConfig.studio.timezoneLabel,
      address,
      location: nonEmpty(doc.studio?.location) ?? address,
      city: nonEmpty(doc.studio?.city) ?? siteConfig.studio.city,
      mapsUrl,
    },
    contact: {
      email,
      emailLink: `mailto:${email}`,
      phone: rawPhone,
      phoneDisplay,
      phoneLink: normalizePhoneLink(rawPhone),
      address,
      mapsUrl,
      consultationUrl:
        nonEmpty(doc.consultationUrl) ?? siteConfig.contact.consultationUrl,
    },
    social: mappedSocial.length > 0 ? mappedSocial : siteConfig.social,
    legal: mappedLegal.length > 0 ? mappedLegal : siteConfig.legal,
    logoUrl,
    logoAlt,
    faviconUrl,
    footerText: nonEmpty(doc.footerText) ?? null,
    defaultSeoTitle:
      nonEmpty(doc.defaultSeoTitle) ??
      `${name} — ${nonEmpty(doc.tagline) ?? siteConfig.tagline}`,
    defaultSeoDescription:
      nonEmpty(doc.defaultSeoDescription) ??
      nonEmpty(doc.siteDescription) ??
      siteConfig.description,
    defaultOgImageUrl: defaultOgImageUrl || null,
    defaultTwitterHandle: nonEmpty(doc.defaultTwitterHandle) ?? null,
    llmsSummary: nonEmpty(doc.llmsSummary) ?? null,
    navigation: {
      headerNavItems: (doc.headerNavItems ?? [])
        .map((item): CmsHeaderNavItem | null => {
          const label = nonEmpty(item.label);
          const href = sanitizeCmsHref(item.href);
          if (!label || !href) {
            return null;
          }
          const navType: CmsHeaderNavItem["navType"] =
            item.navType === "services-megamenu" || item.navType === "dropdown"
              ? item.navType
              : "link";
          return {
            label,
            href,
            navType,
            external: item.external === true,
            dropdownItems: (item.dropdownItems ?? [])
              .map((sub): CmsNavDropdownItem | null => {
                const subLabel = nonEmpty(sub.label);
                const subHref = sanitizeCmsHref(sub.href);
                if (!subLabel || !subHref) {
                  return null;
                }
                return {
                  label: subLabel,
                  href: subHref,
                  description: nonEmpty(sub.description) ?? null,
                  badge: nonEmpty(sub.badge) ?? null,
                };
              })
              .filter((x): x is CmsNavDropdownItem => x !== null),
          };
        })
        .filter((x): x is CmsHeaderNavItem => x !== null),
      headerCta: {
        label: nonEmpty(doc.headerCta?.label) ?? "Start a Project",
        href: sanitizeCmsHref(doc.headerCta?.href) ?? "/contact",
      },
      footerColumns: (doc.footerColumns ?? [])
        .map((col): CmsFooterColumn | null => {
          const heading = nonEmpty(col.heading);
          if (!heading) {
            return null;
          }
          const links = (col.links ?? [])
            .map((lnk) => {
              const label = nonEmpty(lnk.label);
              const href = sanitizeCmsHref(lnk.href);
              if (!label || !href) {
                return null;
              }
              return {
                label,
                href,
                external: lnk.external === true,
              };
            })
            .filter(
              (x): x is { label: string; href: string; external: boolean } =>
                x !== null
            );
          return { heading, links };
        })
        .filter((x): x is CmsFooterColumn => x !== null),
    },
  };
}

/**
 * Maps a Payload `pages` document into `CmsMappedPage` preserving typed section blocks and metadata.
 */
export function mapCmsPageToViewModel(doc: CmsPage): CmsMappedPage {
  const isPublished =
    doc.editorialStatus === "published" && doc._status !== "draft";

  return {
    id: String(doc.id),
    title: doc.title,
    slug: doc.slug,
    pageTemplate: doc.pageTemplate,
    summary: nonEmpty(doc.summary) ?? null,
    isPublished,
    publishedAt: nonEmpty(doc.publishedAt) ?? null,
    updatedAt: nonEmpty(doc.updatedAt) ?? null,
    heroConfig: doc.heroConfig ?? null,
    legalMeta: doc.legalMeta ?? null,
    contentLexical: doc.content ?? null,
    sections: Array.isArray(doc.sections) ? doc.sections : [],
    aeo: mapCmsAeo(doc.aeo),
    seoMeta: doc.seo ?? null,
  };
}

export type CmsPageBlockByType<T extends CmsPageSectionBlock["blockType"]> =
  Extract<CmsPageSectionBlock, { blockType: T }>;

/**
 * Extracts all sections matching a given `blockType` from a mapped CMS page.
 */
export function findPageBlocksByType<T extends CmsPageSectionBlock["blockType"]>(
  page: CmsMappedPage | null | undefined,
  blockType: T
): Array<CmsPageBlockByType<T>> {
  if (!page) {
    return [];
  }
  return page.sections.filter(
    (block): block is CmsPageBlockByType<T> => block.blockType === blockType
  );
}

/**
 * Finds the first section matching a given `blockType` (and optional predicate) on a mapped CMS page.
 */
export function findPageBlock<T extends CmsPageSectionBlock["blockType"]>(
  page: CmsMappedPage | null | undefined,
  blockType: T,
  predicate?: (block: CmsPageBlockByType<T>) => boolean
): CmsPageBlockByType<T> | undefined {
  const matches = findPageBlocksByType(page, blockType);
  if (!predicate) {
    return matches[0];
  }
  return matches.find(predicate);
}
