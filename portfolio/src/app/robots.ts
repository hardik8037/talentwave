import type { MetadataRoute } from "next";
import { buildPortfolioRobotsRules } from "@/lib/seo/crawlers";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: buildPortfolioRobotsRules(),
    sitemap: "https://work.talentwavedigital.com/sitemap.xml",
    host: "https://work.talentwavedigital.com",
  };
}
