import type { MetadataRoute } from "next";
import { buildAiCrawlerRobotsRules } from "@/lib/seo/crawlers";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: buildAiCrawlerRobotsRules(["/api/", "/hero-concepts/"]),
    sitemap: "https://talentwavedigital.com/sitemap.xml",
    host: "https://talentwavedigital.com",
  };
}
