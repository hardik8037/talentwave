import { siteConfig } from "../../config/site";
import {
  BLOG_CATEGORIES,
  getAllPublishedArticles,
  getArticleBySlug,
  getFeaturedArticle,
  type BlogCategory,
} from "../../data/blog";
import { SERVICE_CATEGORIES, type ServiceCategory } from "../../data/navigation";
import { ALL_SERVICE_SLUGS, getServiceBySlug, SERVICES_DATA } from "../../data/services";
import {
  fetchBlogCategories,
  fetchPublishedBlogPostBySlug,
  fetchPublishedBlogPosts,
  fetchPublishedPageBySlug,
  fetchPublishedPages,
  fetchPublishedServiceBySlug,
  fetchPublishedServices,
  fetchWebsiteSettings,
  type CmsClientOptions,
  type FetchLike,
} from "./client";
import { getCmsConfig, type CmsRuntimeConfig } from "./config";
import {
  buildServiceCategoriesFromCms,
  mapCmsBlogPostToArticle,
  mapCmsCategoriesToFilterTabs,
  mapCmsPageToViewModel,
  mapCmsServiceToServiceItem,
  mapCmsWebsiteSettingsToSiteConfig,
  type CmsBlogCategoryItem,
  type CmsMappedBlogArticle,
  type CmsMappedPage,
  type CmsMappedService,
  type CmsMappedSiteConfig,
} from "./mappers";

export interface DualSafeSourceOptions {
  config?: CmsRuntimeConfig;
  fetchFn?: FetchLike;
  depth?: number;
}

export interface ServicesCatalogResult {
  source: "cms" | "static";
  services: CmsMappedService[];
  serviceCategories: ServiceCategory[];
  slugs: string[];
}

export interface BlogCatalogResult {
  source: "cms" | "static";
  articles: CmsMappedBlogArticle[];
  featuredArticle: CmsMappedBlogArticle | undefined;
  filterLabels: BlogCategory[];
  categories: CmsBlogCategoryItem[];
}

export interface SiteConfigResult {
  source: "cms" | "static";
  config: CmsMappedSiteConfig;
}

export interface PageResult {
  source: "cms" | "static";
  page: CmsMappedPage | null;
}

export interface PagesCatalogResult {
  source: "cms" | "static";
  pages: CmsMappedPage[];
}

function toClientOptions(options: DualSafeSourceOptions): CmsClientOptions {
  return {
    config: options.config,
    fetchFn: options.fetchFn,
    depth: options.depth,
  };
}

function buildStaticServicesResult(): ServicesCatalogResult {
  const services = Object.values(SERVICES_DATA);
  return {
    source: "static",
    services,
    serviceCategories: SERVICE_CATEGORIES,
    slugs: ALL_SERVICE_SLUGS,
  };
}

function buildStaticBlogResult(): BlogCatalogResult {
  const articles = getAllPublishedArticles();
  const categoryNames = BLOG_CATEGORIES.filter((c) => c !== "All Articles");
  return {
    source: "static",
    articles,
    featuredArticle: getFeaturedArticle(),
    filterLabels: [...BLOG_CATEGORIES],
    categories: categoryNames.map((name, idx) => ({
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
      description: null,
      sortOrder: idx,
    })),
  };
}

function buildStaticSiteConfigResult(): SiteConfigResult {
  return {
    source: "static",
    config: {
      ...siteConfig,
      logoUrl: "/images/logo.png",
      logoAlt: `${siteConfig.name} Logo`,
      faviconUrl: "/icon.png",
      footerText: null,
      defaultSeoTitle: `${siteConfig.name} — ${siteConfig.tagline}`,
      defaultSeoDescription: siteConfig.description,
      defaultOgImageUrl: null,
      defaultTwitterHandle: null,
      llmsSummary: null,
      navigation: {
        headerNavItems: [],
        headerCta: {
          label: "Start a Project",
          href: "/contact",
        },
        footerColumns: [],
      },
    },
  };
}

/**
 * Returns services from CMS when integration is enabled, or static data when disabled / fallback-enabled.
 */
export async function getServicesCatalogFromSource(
  options: DualSafeSourceOptions = {}
): Promise<ServicesCatalogResult> {
  const config = options.config ?? getCmsConfig();
  if (!config.enabled) {
    return buildStaticServicesResult();
  }

  try {
    const rawServices = await fetchPublishedServices(toClientOptions(options));
    const lookup = new Map(rawServices.map((s) => [String(s.id), s]));
    const services = rawServices.map((svc) =>
      mapCmsServiceToServiceItem(svc, lookup)
    );
    return {
      source: "cms",
      services,
      serviceCategories: buildServiceCategoriesFromCms(services),
      slugs: services.map((s) => s.slug),
    };
  } catch (err) {
    if (config.allowStaticFallback) {
      return buildStaticServicesResult();
    }
    throw err;
  }
}

/**
 * Returns a single published service by slug in dual-safe mode.
 */
export async function getServiceBySlugFromSource(
  slug: string,
  options: DualSafeSourceOptions = {}
): Promise<CmsMappedService | null> {
  const config = options.config ?? getCmsConfig();
  if (!config.enabled) {
    return getServiceBySlug(slug) ?? null;
  }

  try {
    const doc = await fetchPublishedServiceBySlug(slug, toClientOptions(options));
    return doc ? mapCmsServiceToServiceItem(doc) : null;
  } catch (err) {
    if (config.allowStaticFallback) {
      return getServiceBySlug(slug) ?? null;
    }
    throw err;
  }
}

/**
 * Returns published blog posts and ordered categories in dual-safe mode.
 */
export async function getBlogCatalogFromSource(
  options: DualSafeSourceOptions = {}
): Promise<BlogCatalogResult> {
  const config = options.config ?? getCmsConfig();
  if (!config.enabled) {
    return buildStaticBlogResult();
  }

  try {
    const [rawPosts, rawCategories] = await Promise.all([
      fetchPublishedBlogPosts(toClientOptions(options)),
      fetchBlogCategories(toClientOptions(options)),
    ]);
    const postLookup = new Map(rawPosts.map((p) => [String(p.id), p]));
    const categoryLookup = new Map(rawCategories.map((c) => [String(c.id), c]));

    const articles = rawPosts.map((post) =>
      mapCmsBlogPostToArticle(
        post,
        config.cmsOrigin,
        postLookup,
        categoryLookup
      )
    );
    const tabs = mapCmsCategoriesToFilterTabs(rawCategories);
    const featuredArticle = articles.find((a) => a.featured) ?? articles[0];

    return {
      source: "cms",
      articles,
      featuredArticle,
      filterLabels: tabs.filterLabels,
      categories: tabs.items,
    };
  } catch (err) {
    if (config.allowStaticFallback) {
      return buildStaticBlogResult();
    }
    throw err;
  }
}

/**
 * Returns a single published blog article by slug in dual-safe mode.
 */
export async function getBlogPostBySlugFromSource(
  slug: string,
  options: DualSafeSourceOptions = {}
): Promise<CmsMappedBlogArticle | null> {
  const config = options.config ?? getCmsConfig();
  if (!config.enabled) {
    const staticArticle = getArticleBySlug(slug);
    return staticArticle && staticArticle.isPublished ? staticArticle : null;
  }

  try {
    const doc = await fetchPublishedBlogPostBySlug(
      slug,
      toClientOptions(options)
    );
    return doc ? mapCmsBlogPostToArticle(doc, config.cmsOrigin) : null;
  } catch (err) {
    if (config.allowStaticFallback) {
      const staticArticle = getArticleBySlug(slug);
      return staticArticle && staticArticle.isPublished ? staticArticle : null;
    }
    throw err;
  }
}

/**
 * Returns WebsiteSettings mapped to `CmsMappedSiteConfig` in dual-safe mode.
 */
export async function getSiteConfigFromSource(
  options: DualSafeSourceOptions = {}
): Promise<SiteConfigResult> {
  const config = options.config ?? getCmsConfig();
  if (!config.enabled) {
    return buildStaticSiteConfigResult();
  }

  try {
    const doc = await fetchWebsiteSettings(toClientOptions(options));
    return {
      source: "cms",
      config: mapCmsWebsiteSettingsToSiteConfig(doc, config.cmsOrigin),
    };
  } catch (err) {
    if (config.allowStaticFallback) {
      return buildStaticSiteConfigResult();
    }
    throw err;
  }
}

/**
 * Returns all published Website Pages in dual-safe mode (`source: "static"` yields an empty list).
 */
export async function getPagesCatalogFromSource(
  options: DualSafeSourceOptions = {}
): Promise<PagesCatalogResult> {
  const config = options.config ?? getCmsConfig();
  if (!config.enabled) {
    return { source: "static", pages: [] };
  }

  try {
    const docs = await fetchPublishedPages(toClientOptions(options));
    return {
      source: "cms",
      pages: docs.map(mapCmsPageToViewModel),
    };
  } catch (err) {
    if (config.allowStaticFallback) {
      return { source: "static", pages: [] };
    }
    throw err;
  }
}

/**
 * Returns a single published Website Page by slug in dual-safe mode (`null` triggers component-level static fallback).
 */
export async function getPageBySlugFromSource(
  slug: string,
  options: DualSafeSourceOptions = {}
): Promise<PageResult> {
  const config = options.config ?? getCmsConfig();
  if (!config.enabled) {
    return { source: "static", page: null };
  }

  try {
    const doc = await fetchPublishedPageBySlug(slug, toClientOptions(options));
    return {
      source: "cms",
      page: doc ? mapCmsPageToViewModel(doc) : null,
    };
  } catch (err) {
    if (config.allowStaticFallback) {
      return { source: "static", page: null };
    }
    throw err;
  }
}
