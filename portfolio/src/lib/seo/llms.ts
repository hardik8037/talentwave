import {
  GROWTH_TRACKS_META,
  PORTFOLIO_CONTACT,
} from "@/data/portfolio-meta";
import { getPortfolioCatalogFromSource } from "@/lib/cms/client";

export async function buildPortfolioLlmsTxtContent(): Promise<string> {
  const catalog = await getPortfolioCatalogFromSource();

  const lines: string[] = [
    "# TalentWave Digital — Client Portfolio Showcase",
    "",
    "> Official client work and case showcase for TalentWave Digital across India and Australia, covering local SEO, full-stack web growth, Google Ads, Social Media, AI Jewellery Shoots, and AI Reels.",
    "",
    `- Portfolio URL: ${PORTFOLIO_CONTACT.portfolioUrl}`,
    `- Main Website: ${PORTFOLIO_CONTACT.mainWebsiteUrl}`,
    `- Headquarters: Surat, Gujarat, India`,
    `- Email: ${PORTFOLIO_CONTACT.email}`,
    `- Phone: ${PORTFOLIO_CONTACT.phoneDisplay}`,
    "",
    "## Growth Tracks",
    ...GROWTH_TRACKS_META.map(
      (t) => `- ${t.shortTitle}: ${t.description}`
    ),
    "",
    `## Published Client Engagements (${catalog.projects.length})`,
    ...catalog.projects.map(
      (p) =>
        `- ${p.clientName} (${p.countryMarket} | ${p.trackLabel} | Services: ${p.servicesDelivered.join(", ")})${p.clientWebsiteUrl ? ` — ${p.clientWebsiteUrl}` : ""}: ${p.shortDescription}`
    ),
    "",
  ];

  return lines.join("\n");
}
