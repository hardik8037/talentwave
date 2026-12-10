import type { Metadata } from "next";
import {
  resolveCmsMediaUrl,
  type CmsMappedBlogArticle,
  type CmsMappedPage,
  type CmsMappedService,
  type CmsMappedSiteConfig,
} from "../cms";

const CANONICAL_SITE_ORIGIN = "https://talentwavedigital.com";

function nonEmpty(value: string | null | undefined): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Resolves a public canonical URL strictly against https://talentwavedigital.com.
 */
export function resolveCanonicalUrl(
  pathname: string,
  overrideCanonical?: string | null
): string {
  const cleanOverride = nonEmpty(overrideCanonical);
  if (cleanOverride) {
    try {
      const parsed = new URL(cleanOverride);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        if (parsed.origin === CANONICAL_SITE_ORIGIN) {
          return parsed.toString();
        }
        return `${CANONICAL_SITE_ORIGIN}${parsed.pathname}${parsed.search}`;
      }
    } catch {
      if (cleanOverride.startsWith("/")) {
        return `${CANONICAL_SITE_ORIGIN}${cleanOverride}`;
      }
    }
  }

  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return normalizedPath === "/"
    ? CANONICAL_SITE_ORIGIN
    : `${CANONICAL_SITE_ORIGIN}${normalizedPath}`;
}

/**
 * Resolves an absolute image URL suitable for OpenGraph/Twitter/JSON-LD consumers.
 */
export function resolveAbsolutePublicImageUrl(
  imagePathOrUrl: string | null | undefined
): string | undefined {
  const candidate = nonEmpty(imagePathOrUrl);
  if (!candidate) {
    return undefined;
  }
  if (candidate.startsWith("https://") || candidate.startsWith("http://")) {
    return candidate;
  }
  if (candidate.startsWith("/")) {
    return `${CANONICAL_SITE_ORIGIN}${candidate}`;
  }
  return undefined;
}

function resolveRobotsMetadata(
  seo?: {
    robots?: {
      noIndex?: boolean | null;
      noFollow?: boolean | null;
    } | null;
  } | null,
  forceNoIndex = false
): NonNullable<Metadata["robots"]> {
  const noIndex = forceNoIndex || seo?.robots?.noIndex === true;
  const noFollow = forceNoIndex || seo?.robots?.noFollow === true;
  return {
    index: !noIndex,
    follow: !noFollow,
  };
}

/**
 * Builds Next.js Metadata for `/services/[slug]` following the exact CMS SEO fallback order.
 */
export function buildServicePageMetadata(
  service: CmsMappedService,
  siteConfig: CmsMappedSiteConfig,
  cmsOrigin: string
): Metadata {
  const seo = service.cmsSeo;
  const metaTitle =
    nonEmpty(seo?.seoTitle) ??
    (nonEmpty(service.title)
      ? `${service.title} — ${siteConfig.name}`
      : siteConfig.defaultSeoTitle);

  const metaDescription =
    nonEmpty(seo?.metaDescription) ??
    nonEmpty(service.heroSupportingCopy) ??
    nonEmpty(service.positioningStatement) ??
    siteConfig.defaultSeoDescription;

  const canonicalUrl = resolveCanonicalUrl(
    `/services/${service.slug}`,
    seo?.canonicalUrl
  );

  const ogTitle = nonEmpty(seo?.ogTitle) ?? metaTitle;
  const ogDescription = nonEmpty(seo?.ogDescription) ?? metaDescription;
  const ogImageUrl = resolveAbsolutePublicImageUrl(
    resolveCmsMediaUrl(seo?.ogImage, cmsOrigin, "") ||
      siteConfig.defaultOgImageUrl ||
      "/images/logo.png"
  );

  const keywords = (seo?.seoKeywords ?? [])
    .map((k) => k.keyword)
    .filter(Boolean);
  const resolvedKeywords =
    keywords.length > 0 ? keywords : service.seo.keywords;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: resolvedKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: resolveRobotsMetadata(seo),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "website",
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      ...(siteConfig.defaultTwitterHandle
        ? {
            site: siteConfig.defaultTwitterHandle,
            creator: siteConfig.defaultTwitterHandle,
          }
        : {}),
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}

/**
 * Builds Next.js Metadata for `/blog/[slug]` enforcing published-only indexing and fallback chain.
 */
export function buildBlogPostMetadata(
  article: CmsMappedBlogArticle,
  siteConfig: CmsMappedSiteConfig,
  cmsOrigin: string
): Metadata {
  const seo = article.seoMeta;

  // Fallback chain: 1. CMS SEO title -> 2. Content title -> 3. Site fallback
  const metaTitle =
    nonEmpty(seo?.seoTitle) ??
    (nonEmpty(article.title)
      ? `${article.title} — ${siteConfig.name}`
      : siteConfig.defaultSeoTitle);

  // Fallback chain: 1. CMS SEO description -> 2. Blog excerpt -> 3. Site fallback
  const metaDescription =
    nonEmpty(seo?.metaDescription) ??
    nonEmpty(article.excerpt) ??
    siteConfig.defaultSeoDescription;

  const canonicalUrl = resolveCanonicalUrl(
    `/blog/${article.slug}`,
    seo?.canonicalUrl
  );

  const ogTitle = nonEmpty(seo?.ogTitle) ?? metaTitle;
  const ogDescription = nonEmpty(seo?.ogDescription) ?? metaDescription;

  const cmsOgImage = resolveCmsMediaUrl(seo?.ogImage, cmsOrigin, "");
  const coverImageAbs = resolveAbsolutePublicImageUrl(
    cmsOgImage || article.coverImage || siteConfig.defaultOgImageUrl
  );
  const ogImageAlt = article.coverImageAlt || article.title;

  const keywords = (seo?.seoKeywords ?? [])
    .map((k) => k.keyword)
    .filter(Boolean);
  const combinedTags = Array.from(
    new Set([article.category, ...(article.tags ?? []), ...keywords])
  );

  return {
    title: metaTitle,
    description: metaDescription,
    ...(combinedTags.length > 0 ? { keywords: combinedTags } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: resolveRobotsMetadata(seo, !article.isPublished),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "article",
      ...(article.publishedAt ? { publishedTime: article.publishedAt } : {}),
      ...(article.updatedAt || article.publishedAt
        ? { modifiedTime: article.updatedAt || article.publishedAt }
        : {}),
      authors: [article.author.name],
      tags: combinedTags,
      ...(coverImageAbs
        ? {
            images: [
              {
                url: coverImageAbs,
                alt: ogImageAlt,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      ...(siteConfig.defaultTwitterHandle
        ? {
            site: siteConfig.defaultTwitterHandle,
            creator: siteConfig.defaultTwitterHandle,
          }
        : {}),
      ...(coverImageAbs ? { images: [coverImageAbs] } : {}),
    },
  };
}

/**
 * Builds Next.js Metadata for core Website Pages (`/`, `/about`, `/services`, `/blog`, `/contact`, legal pages).
 */
export function buildPageMetadata(
  page: CmsMappedPage | null | undefined,
  siteConfig: CmsMappedSiteConfig,
  options: {
    pathname: string;
    cmsOrigin: string;
    fallbackTitle: string;
    fallbackDescription: string;
    fallbackKeywords?: string[];
  }
): Metadata {
  const seo = page?.seoMeta;

  const metaTitle =
    nonEmpty(seo?.seoTitle) ??
    nonEmpty(options.fallbackTitle) ??
    siteConfig.defaultSeoTitle;

  const metaDescription =
    nonEmpty(seo?.metaDescription) ??
    nonEmpty(page?.summary) ??
    nonEmpty(options.fallbackDescription) ??
    siteConfig.defaultSeoDescription;

  const canonicalUrl = resolveCanonicalUrl(
    options.pathname,
    seo?.canonicalUrl
  );

  const ogTitle = nonEmpty(seo?.ogTitle) ?? metaTitle;
  const ogDescription = nonEmpty(seo?.ogDescription) ?? metaDescription;
  const twitterTitle = nonEmpty(seo?.twitterTitle) ?? ogTitle;
  const twitterDescription = nonEmpty(seo?.twitterDescription) ?? ogDescription;

  const cmsOgImage = resolveCmsMediaUrl(seo?.ogImage, options.cmsOrigin, "");
  const ogImageUrl = resolveAbsolutePublicImageUrl(
    cmsOgImage || siteConfig.defaultOgImageUrl
  );

  const cmsKeywords = (seo?.seoKeywords ?? [])
    .map((k) => k.keyword)
    .filter(Boolean);
  const keywords =
    cmsKeywords.length > 0 ? cmsKeywords : options.fallbackKeywords;

  return {
    title: metaTitle,
    description: metaDescription,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: resolveRobotsMetadata(seo, page ? !page.isPublished : false),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "website",
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: twitterTitle,
      description: twitterDescription,
      ...(siteConfig.defaultTwitterHandle
        ? {
            site: siteConfig.defaultTwitterHandle,
            creator: siteConfig.defaultTwitterHandle,
          }
        : {}),
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}
