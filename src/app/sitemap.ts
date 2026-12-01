import type { MetadataRoute } from "next";
import { getBlogCatalogFromSource, getServicesCatalogFromSource } from "@/lib/cms";

export const dynamic = "force-static";

const CANONICAL_SITE_ORIGIN = "https://talentwavedigital.com";

export async function buildSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${CANONICAL_SITE_ORIGIN}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${CANONICAL_SITE_ORIGIN}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${CANONICAL_SITE_ORIGIN}/services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${CANONICAL_SITE_ORIGIN}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${CANONICAL_SITE_ORIGIN}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${CANONICAL_SITE_ORIGIN}/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${CANONICAL_SITE_ORIGIN}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const [servicesCatalog, blogCatalog] = await Promise.all([
    getServicesCatalogFromSource(),
    getBlogCatalogFromSource(),
  ]);

  const serviceRoutes: MetadataRoute.Sitemap = servicesCatalog.services
    .filter((service) => service.cmsSeo?.robots?.noIndex !== true)
    .map((service) => ({
      url: `${CANONICAL_SITE_ORIGIN}/services/${service.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));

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

  return [...staticRoutes, ...serviceRoutes, ...blogRoutes];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries();
}
