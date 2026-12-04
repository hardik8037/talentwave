import type { MetadataRoute } from "next";
import { getPortfolioCatalogFromSource } from "@/lib/cms/client";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getPortfolioCatalogFromSource();
  const latestUpdate = catalog.projects
    .map((p) => (p.publishedAt ? new Date(p.publishedAt).getTime() : 0))
    .reduce((max, val) => (val > max ? val : max), 0);

  return [
    {
      url: "https://work.talentwavedigital.com",
      lastModified: latestUpdate > 0 ? new Date(latestUpdate) : new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
  ];
}
