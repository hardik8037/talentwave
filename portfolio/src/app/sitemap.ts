import type { MetadataRoute } from "next";
import { getPortfolioCatalogFromSource } from "@/lib/cms/client";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getPortfolioCatalogFromSource();
  const latestUpdate = catalog.projects
    .map((p) => {
      const candidate = p.updatedAt || p.publishedAt;
      if (!candidate) return 0;
      const ms = new Date(candidate).getTime();
      return Number.isNaN(ms) ? 0 : ms;
    })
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
