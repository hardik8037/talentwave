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

  const publisherLogo = logoUrl
    ? {
        "@type": "ImageObject",
        url: logoUrl,
      }
    : undefined;

  const keywords = (article.seoMeta?.seoKeywords ?? [])
    .map((k) => k.keyword)
    .filter(Boolean);

  return compactObject({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description:
      article.seoMeta?.metaDescription?.trim() || article.excerpt.trim(),
    image: imageUrl,
    datePublished: article.publishedAt || undefined,
    dateModified: article.updatedAt || article.publishedAt || undefined,
    author: authorObject,
    publisher: compactObject({
      "@type": "Organization",
      name: siteConfig.name,
      url: "https://talentwavedigital.com",
      logo: publisherLogo,
    }),
    articleSection: article.category,
    keywords: keywords.length > 0 ? keywords : article.tags,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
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
 * Generates Schema.org `BreadcrumbList` JSON-LD cleanly for detail pages.
 */
export function buildBreadcrumbJsonLd(
  items: BreadcrumbJsonLdItem[]
): Record<string, unknown> | null {
  if (items.length === 0) {
    return null;
  }
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: resolveCanonicalUrl(item.path),
    })),
  };
}

/**
 * Generates Schema.org `Service` JSON-LD aligned with existing public service pages.
 */
export function buildServiceJsonLd(
  service: CmsMappedService,
  siteConfig: CmsMappedSiteConfig
): Record<string, unknown> {
  return compactObject({
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.heroSupportingCopy || service.positioningStatement,
    url: resolveCanonicalUrl(
      `/services/${service.slug}`,
      service.cmsSeo?.canonicalUrl
    ),
    provider: {
      "@type": "Organization",
      name: siteConfig.name,
      url: "https://talentwavedigital.com",
    },
    serviceType: service.category,
    areaServed: "Worldwide",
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
 * Generates Schema.org `Organization` JSON-LD from verified site configuration.
 */
export function buildOrganizationJsonLd(
  siteConfig: CmsMappedSiteConfig
): Record<string, unknown> {
  const sameAs = siteConfig.social
    .filter((entry) => entry.isVerified && typeof entry.href === "string" && entry.href.startsWith("https://"))
    .map((entry) => entry.href);

  return compactObject({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: "https://talentwavedigital.com",
    logo: resolveAbsolutePublicImageUrl(siteConfig.logoUrl),
    description: siteConfig.description,
    email: siteConfig.contact.email || undefined,
    telephone: siteConfig.contact.phoneDisplay || undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  });
}

/**
 * Generates Schema.org `WebSite` JSON-LD for the canonical public website.
 */
export function buildWebSiteJsonLd(
  siteConfig: CmsMappedSiteConfig
): Record<string, unknown> {
  return compactObject({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: "https://talentwavedigital.com",
    description: siteConfig.defaultSeoDescription || siteConfig.description,
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: "https://talentwavedigital.com",
    },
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

  if (type === "BlogPosting") {
    if (typeof data.headline !== "string" || !data.headline) {
      errors.push("BlogPosting missing headline.");
    }
    if (typeof data.description !== "string" || !data.description) {
      errors.push("BlogPosting missing description.");
    }
    if (!data.author || typeof data.author !== "object") {
      errors.push("BlogPosting missing author.");
    }
    if (!data.publisher || typeof data.publisher !== "object") {
      errors.push("BlogPosting missing publisher.");
    }
    if (typeof data.datePublished !== "string" || !data.datePublished) {
      errors.push("BlogPosting missing datePublished.");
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
        if (q["@type"] !== "Question" || typeof q.name !== "string" || !q.name.trim()) {
          errors.push(`FAQPage entry ${idx} missing valid Question.name.`);
        }
        if (
          q.acceptedAnswer?.["@type"] !== "Answer" ||
          typeof q.acceptedAnswer?.text !== "string" ||
          !q.acceptedAnswer.text.trim()
        ) {
          errors.push(`FAQPage entry ${idx} missing valid acceptedAnswer.text.`);
        }
      });
    }
  } else if (type === "Organization") {
    if (typeof data.name !== "string" || !data.name.trim()) {
      errors.push("Organization missing name.");
    }
    if (typeof data.url !== "string" || !data.url.startsWith("https://")) {
      errors.push("Organization missing canonical https url.");
    }
  } else if (type === "WebSite") {
    if (typeof data.name !== "string" || !data.name.trim()) {
      errors.push("WebSite missing name.");
    }
    if (typeof data.url !== "string" || !data.url.startsWith("https://")) {
      errors.push("WebSite missing canonical https url.");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
