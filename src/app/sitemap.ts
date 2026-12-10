import type { MetadataRoute } from "next";
import {
  getBlogCatalogFromSource,
  getPagesCatalogFromSource,
  getServicesCatalogFromSource,
  isPublishableDynamicCmsPage,
} from "@/lib/cms";

export const dynamic = "force-static";

const CANONICAL_SITE_ORIGIN = "https://talentwavedigital.com";

const CORE_PAGE_ROUTE_CONFIG: Array<{
  slug: string;
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { slug: "home", path: "", changeFrequency: "weekly", priority: 1.0 },
  { slug: "about", path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { slug: "services", path: "/services", changeFrequency: "weekly", priority: 0.9 },
  { slug: "blog", path: "/blog", changeFrequency: "weekly", priority: 0.8 },
  { slug: "contact", path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  { slug: "privacy-policy", path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
  { slug: "terms", path: "/terms", changeFrequency: "yearly", priority: 0.3 },
];

export async function buildSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const [pagesCatalog, servicesCatalog, blogCatalog] = await Promise.all([
    getPagesCatalogFromSource(),
    getServicesCatalogFromSource(),
    getBlogCatalogFromSource(),
  ]);

  const cmsPagesBySlug = new Map(
    pagesCatalog.pages.map((page) => [page.slug, page])
  );

  const staticRoutes: MetadataRoute.Sitemap = CORE_PAGE_ROUTE_CONFIG.filter(
    (entry) => {
      const cmsPage = cmsPagesBySlug.get(entry.slug);
      return cmsPage ? cmsPage.isPublished && cmsPage.seoMeta?.robots?.noIndex !== true : true;
    }
  ).map((entry) => {
    const cmsPage = cmsPagesBySlug.get(entry.slug);
    const parsedDate = cmsPage
      ? new Date(cmsPage.updatedAt || cmsPage.publishedAt || "")
      : now;
    const lastModified = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;

    return {
      url: `${CANONICAL_SITE_ORIGIN}${entry.path}`,
      lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    };
  });

  const serviceRoutes: MetadataRoute.Sitemap = servicesCatalog.services
    .filter((service) => service.cmsSeo?.robots?.noIndex !== true)
    .map((service) => {
      const parsedDate = new Date(
        service.updatedAt || service.publishedAt || ""
      );
      const lastModified = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;
      return {
        url: `${CANONICAL_SITE_ORIGIN}/services/${service.slug}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      };
    });

  const blogRoutes: MetadataRoute.Sitemap = blogCatalog.articles
    .filter((article) => article.isPublished && article.seoMeta?.robots?.noIndex !== true)
    .map((article) => {
      const parsedDate = new Date(article.updatedAt || article.publishedAt);
      const lastModified = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;
      return {
        url: `${CANONICAL_SITE_ORIGIN}/blog/${article.slug}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      };
    });

  const dynamicPageRoutes: MetadataRoute.Sitemap = pagesCatalog.pages
    .filter(
      (page) =>
        isPublishableDynamicCmsPage(page) &&
        page.seoMeta?.robots?.noIndex !== true
    )
    .map((page) => {
      const parsedDate = new Date(page.updatedAt || page.publishedAt || "");
      const lastModified = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;
      return {
        url: `${CANONICAL_SITE_ORIGIN}/${page.slug}`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      };
    });

  return [...staticRoutes, ...dynamicPageRoutes, ...serviceRoutes, ...blogRoutes];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries();
}
