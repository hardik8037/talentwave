import type { BlogFaqItem } from "../../data/blog";
import type {
  CmsMappedBlogArticle,
  CmsMappedService,
  CmsMappedSiteConfig,
} from "../cms";
import {
  resolveAbsolutePublicImageUrl,
  resolveCanonicalUrl,
} from "./metadata";

export const CANONICAL_SITE_ORIGIN = "https://talentwavedigital.com";
export const ORGANIZATION_ID = `${CANONICAL_SITE_ORIGIN}/#organization`;
export const WEBSITE_ID = `${CANONICAL_SITE_ORIGIN}/#website`;
export const LOCAL_BUSINESS_ID = `${CANONICAL_SITE_ORIGIN}/#localbusiness`;

export interface BreadcrumbJsonLdItem {
  name: string;
  path: string;
}

export interface JsonLdValidationResult {
  valid: boolean;
  errors: string[];
}

function compactObject<T extends Record<string, unknown>>(obj: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }
    if (Array.isArray(value) && value.length === 0) {
      continue;
    }
    result[key] = value;
  }
  return result as T;
}

function buildPostalAddress(siteConfig: CmsMappedSiteConfig) {
  if (!siteConfig.studio.address) {
    return undefined;
  }
  return compactObject({
    "@type": "PostalAddress",
    streetAddress: siteConfig.studio.address,
    addressLocality: "Surat",
    addressRegion: "Gujarat",
    addressCountry: "IN",
  });
}

function buildOrganizationSummary(
  siteConfig: CmsMappedSiteConfig,
  logoUrl?: string
) {
  return compactObject({
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: siteConfig.name,
    url: CANONICAL_SITE_ORIGIN,
    logo: logoUrl
      ? {
          "@type": "ImageObject",
          url: logoUrl,
        }
      : undefined,
  });
}

/**
 * Builds canonical Schema.org `Organization` JSON-LD using verified business metadata and entity @id.
 */
export function buildOrganizationJsonLd(
  siteConfig: CmsMappedSiteConfig
): Record<string, unknown> {
  const sameAs = siteConfig.social
    .filter(
      (entry) =>
        entry.isVerified &&
        typeof entry.href === "string" &&
        entry.href.startsWith("https://")
    )
    .map((entry) => entry.href);

  const logoUrl = resolveAbsolutePublicImageUrl(siteConfig.logoUrl);

  return compactObject({
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: siteConfig.name,
    legalName: siteConfig.name,
    url: CANONICAL_SITE_ORIGIN,
    logo: logoUrl
      ? {
          "@type": "ImageObject",
          url: logoUrl,
        }
      : undefined,
    description: siteConfig.description,
    email: siteConfig.contact.email || undefined,
    telephone: siteConfig.contact.phoneDisplay || undefined,
    address: buildPostalAddress(siteConfig),
    contactPoint: siteConfig.contact.email || siteConfig.contact.phoneLink
      ? compactObject({
          "@type": "ContactPoint",
          contactType: "customer service",
          email: siteConfig.contact.email || undefined,
          telephone: siteConfig.contact.phoneLink || undefined,
          areaServed: ["IN", "AU", "Worldwide"],
          availableLanguage: ["English"],
        })
      : undefined,
    areaServed: ["India", "Australia", "Worldwide"],
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  });
}

/**
 * Builds Schema.org `ProfessionalService` (LocalBusiness subtype) linked to Organization @id
 * strictly using verified studio address and contact fields.
 */
export function buildProfessionalServiceJsonLd(
  siteConfig: CmsMappedSiteConfig
): Record<string, unknown> {
  const address = buildPostalAddress(siteConfig);
  const logoUrl = resolveAbsolutePublicImageUrl(siteConfig.logoUrl);
  const sameAs = siteConfig.social
    .filter(
      (entry) =>
        entry.isVerified &&
        typeof entry.href === "string" &&
        entry.href.startsWith("https://")
    )
    .map((entry) => entry.href);

  return compactObject({
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": LOCAL_BUSINESS_ID,
    name: siteConfig.name,
    url: CANONICAL_SITE_ORIGIN,
    image: logoUrl,
    description: siteConfig.description,
    email: siteConfig.contact.email || undefined,
    telephone: siteConfig.contact.phoneDisplay || undefined,
    address,
    hasMap: siteConfig.studio.mapsUrl || undefined,
    parentOrganization: {
      "@id": ORGANIZATION_ID,
    },
    areaServed: [
      { "@type": "City", name: "Surat" },
      { "@type": "Country", name: "India" },
      { "@type": "Country", name: "Australia" },
    ],
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  });
}

/**
 * Builds Schema.org `WebSite` JSON-LD linked cleanly to Organization @id.
 */
export function buildWebSiteJsonLd(
  siteConfig: CmsMappedSiteConfig
): Record<string, unknown> {
  return compactObject({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: siteConfig.name,
    url: CANONICAL_SITE_ORIGIN,
    description: siteConfig.defaultSeoDescription || siteConfig.description,
    inLanguage: "en",
    publisher: {
      "@id": ORGANIZATION_ID,
    },
  });
}

/**
 * Builds Schema.org `WebPage` / `AboutPage` / `ContactPage` / `CollectionPage` JSON-LD
 * linked consistently to `WebSite`, `Organization`, and page `BreadcrumbList`.
 */
export function buildWebPageJsonLd(args: {
  pageType?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  pathname: string;
  canonicalOverride?: string | null;
  name: string;
  description: string;
  datePublished?: string | null;
  dateModified?: string | null;
  hasBreadcrumb?: boolean;
  mainEntity?: Record<string, unknown>;
}): Record<string, unknown> {
  const canonicalUrl = resolveCanonicalUrl(args.pathname, args.canonicalOverride);
  const pageType = args.pageType ?? "WebPage";

  return compactObject({
    "@context": "https://schema.org",
    "@type": pageType,
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: args.name,
    description: args.description,
    inLanguage: "en",
    isPartOf: {
      "@id": WEBSITE_ID,
    },
    about: {
      "@id": ORGANIZATION_ID,
    },
    datePublished: args.datePublished || undefined,
    dateModified: args.dateModified || undefined,
    breadcrumb: args.hasBreadcrumb
      ? {
          "@id": `${canonicalUrl}#breadcrumb`,
        }
      : undefined,
    mainEntity: args.mainEntity,
  });
}

/**
 * Generates Schema.org `BlogPosting` JSON-LD strictly from verified published article fields.
 */
export function buildBlogPostingJsonLd(args: {
  article: CmsMappedBlogArticle;
  siteConfig: CmsMappedSiteConfig;
}): Record<string, unknown> {
  const { article, siteConfig } = args;
  const canonicalUrl = resolveCanonicalUrl(
    `/blog/${article.slug}`,
    article.seoMeta?.canonicalUrl
  );
  const imageUrl = resolveAbsolutePublicImageUrl(article.coverImage);
  const logoUrl = resolveAbsolutePublicImageUrl(siteConfig.logoUrl);

  const isEditorialTeam = /editorial|team|talentwave/i.test(article.author.name);
  const hasPersonSignals =
    !isEditorialTeam ||
    Boolean(article.author.profileUrl || article.author.bio);

  const authorObject = compactObject({
    "@type": hasPersonSignals && !isEditorialTeam ? "Person" : "Organization",
    name: article.author.name,
    jobTitle:
      hasPersonSignals && !isEditorialTeam ? article.author.role : undefined,
    description: article.author.bio,
    url: article.author.profileUrl
      ? resolveAbsolutePublicImageUrl(article.author.profileUrl) ??
        article.author.profileUrl
      : undefined,
    image: resolveAbsolutePublicImageUrl(article.author.image),
  });

  const keywords = (article.seoMeta?.seoKeywords ?? [])
    .map((k) => k.keyword)
    .filter(Boolean);

  return compactObject({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonicalUrl}#article`,
    headline: article.title,
    description:
      article.seoMeta?.metaDescription?.trim() || article.excerpt.trim(),
    image: imageUrl,
    datePublished: article.publishedAt || undefined,
    dateModified: article.updatedAt || article.publishedAt || undefined,
    inLanguage: "en",
    author: authorObject,
    publisher: buildOrganizationSummary(siteConfig, logoUrl),
    isPartOf: {
      "@id": WEBSITE_ID,
    },
    articleSection: article.category,
    keywords: keywords.length > 0 ? keywords : article.tags,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
    },
  });
}

/**
 * Generates Schema.org `FAQPage` JSON-LD only when valid visible FAQ entries exist.
 */
export function buildFaqPageJsonLd(
  faqs: BlogFaqItem[] | undefined
): Record<string, unknown> | null {
  const validFaqs = (faqs ?? []).filter(
    (item) =>
      typeof item.question === "string" &&
      item.question.trim().length > 0 &&
      typeof item.answer === "string" &&
      item.answer.trim().length > 0
  );

  if (validFaqs.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: validFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question.trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer.trim(),
      },
    })),
  };
}

/**
 * Generates Schema.org `BreadcrumbList` JSON-LD cleanly with deterministic `#breadcrumb` @id.
 */
export function buildBreadcrumbJsonLd(
  items: BreadcrumbJsonLdItem[],
  pagePathname?: string
): Record<string, unknown> | null {
  if (items.length === 0) {
    return null;
  }
  const targetPath = pagePathname ?? items[items.length - 1]?.path ?? "/";
  const canonicalUrl = resolveCanonicalUrl(targetPath);

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: resolveCanonicalUrl(item.path),
    })),
  };
}

/**
 * Generates Schema.org `Service` JSON-LD linked to Organization @id and capabilities OfferCatalog.
 */
export function buildServiceJsonLd(
  service: CmsMappedService,
  siteConfig: CmsMappedSiteConfig
): Record<string, unknown> {
  const canonicalUrl = resolveCanonicalUrl(
    `/services/${service.slug}`,
    service.cmsSeo?.canonicalUrl
  );

  return compactObject({
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${canonicalUrl}#service`,
    name: service.title,
    description: service.heroSupportingCopy || service.positioningStatement,
    url: canonicalUrl,
    provider: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: siteConfig.name,
      url: CANONICAL_SITE_ORIGIN,
    },
    serviceType: service.category,
    areaServed: ["India", "Australia", "Worldwide"],
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
    },
    hasOfferCatalog:
      service.heroCapabilities.length > 0
        ? {
            "@type": "OfferCatalog",
            name: `${service.title} Capabilities`,
            itemListElement: service.heroCapabilities.map((cap, idx) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: cap,
              },
              position: idx + 1,
            })),
          }
        : undefined,
  });
}

/**
 * Validates structural Schema.org JSON-LD integrity before emission or in tests.
 */
export function validateJsonLdObject(
  data: Record<string, unknown> | null | undefined
): JsonLdValidationResult {
  const errors: string[] = [];
  if (!data || typeof data !== "object") {
    return { valid: false, errors: ["JSON-LD object is missing."] };
  }

  if (data["@context"] !== "https://schema.org") {
    errors.push("JSON-LD missing @context = 'https://schema.org'.");
  }

  const type = data["@type"];
  if (typeof type !== "string" || !type) {
    errors.push("JSON-LD missing @type.");
  }

  if (type === "BlogPosting" || type === "Article") {
    if (typeof data.headline !== "string" || !data.headline) {
      errors.push(`${type} missing headline.`);
    }
    if (typeof data.description !== "string" || !data.description) {
      errors.push(`${type} missing description.`);
    }
    if (!data.author || typeof data.author !== "object") {
      errors.push(`${type} missing author.`);
    }
    if (!data.publisher || typeof data.publisher !== "object") {
      errors.push(`${type} missing publisher.`);
    }
    if (typeof data.datePublished !== "string" || !data.datePublished) {
      errors.push(`${type} missing datePublished.`);
    }
  } else if (type === "FAQPage") {
    const mainEntity = data.mainEntity;
    if (!Array.isArray(mainEntity) || mainEntity.length === 0) {
      errors.push("FAQPage must contain at least one Question.");
    } else {
      mainEntity.forEach((entry, idx) => {
        const q = entry as {
          "@type"?: unknown;
          name?: unknown;
          acceptedAnswer?: { "@type"?: unknown; text?: unknown };
        };
        if (
          q["@type"] !== "Question" ||
          typeof q.name !== "string" ||
          !q.name.trim()
        ) {
          errors.push(`FAQPage entry ${idx} missing valid Question.name.`);
        }
        if (
          q.acceptedAnswer?.["@type"] !== "Answer" ||
          typeof q.acceptedAnswer?.text !== "string" ||
          !q.acceptedAnswer.text.trim()
        ) {
          errors.push(
            `FAQPage entry ${idx} missing valid acceptedAnswer.text.`
          );
        }
      });
    }
  } else if (
    type === "Organization" ||
    type === "ProfessionalService" ||
    type === "LocalBusiness" ||
    type === "WebSite"
  ) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      errors.push(`${type} missing name.`);
    }
    if (typeof data.url !== "string" || !data.url.startsWith("https://")) {
      errors.push(`${type} missing canonical https url.`);
    }
  } else if (
    type === "WebPage" ||
    type === "AboutPage" ||
    type === "ContactPage" ||
    type === "CollectionPage"
  ) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      errors.push(`${type} missing name.`);
    }
    if (typeof data.url !== "string" || !data.url.startsWith("https://")) {
      errors.push(`${type} missing canonical https url.`);
    }
  } else if (type === "Service") {
    if (typeof data.name !== "string" || !data.name.trim()) {
      errors.push("Service missing name.");
    }
    if (!data.provider || typeof data.provider !== "object") {
      errors.push("Service missing provider.");
    }
  } else if (type === "BreadcrumbList") {
    if (!Array.isArray(data.itemListElement) || data.itemListElement.length === 0) {
      errors.push("BreadcrumbList missing itemListElement.");
    }
  } else if (type === "CreativeWork") {
    if (typeof data.name !== "string" || !data.name.trim()) {
      errors.push("CreativeWork missing name.");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
