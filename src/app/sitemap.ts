import type { MetadataRoute } from "next";
import { getAllPublishedArticles } from "@/data/blog";
import { SERVICE_CATEGORIES } from "@/data/navigation";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://talentwavedigital.com";
  const now = new Date();

  // Core static agency routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // All 11 verified service pages
  const serviceRoutes: MetadataRoute.Sitemap = SERVICE_CATEGORIES.flatMap((cat) =>
    cat.items.map((service) => ({
      url: `${baseUrl}${service.href}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }))
  );

  // All published blog articles (drafts automatically excluded)
  const blogRoutes: MetadataRoute.Sitemap = getAllPublishedArticles().map((article) => ({
    url: `${baseUrl}/blog/${article.slug}`,
    lastModified: new Date(article.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes, ...blogRoutes];
}

