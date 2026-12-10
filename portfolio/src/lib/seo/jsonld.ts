import {
  PORTFOLIO_CONTACT,
  PORTFOLIO_SOCIAL_LINKS,
} from "@/data/portfolio-meta";
import type { PortfolioCatalogResult, PortfolioProjectItem } from "@/lib/cms/types";

export const PORTFOLIO_SITE_ORIGIN = PORTFOLIO_CONTACT.portfolioUrl;
export const MAIN_SITE_ORIGIN = PORTFOLIO_CONTACT.mainWebsiteUrl;
export const MAIN_ORGANIZATION_ID = `${MAIN_SITE_ORIGIN}/#organization`;
export const PORTFOLIO_WEBSITE_ID = `${PORTFOLIO_SITE_ORIGIN}/#website`;
export const PORTFOLIO_COLLECTION_ID = `${PORTFOLIO_SITE_ORIGIN}/#collection`;

function compactObject<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out as T;
}

export function buildPortfolioCreativeWorkNode(
  project: PortfolioProjectItem
): Record<string, unknown> {
  const workUrl = project.clientWebsiteUrl || `${PORTFOLIO_SITE_ORIGIN}/#project-${project.slug}`;
  return compactObject({
    "@type": "CreativeWork",
    "@id": `${PORTFOLIO_SITE_ORIGIN}/#work-${project.slug}`,
    name: project.title,
    headline: project.clientName,
    description: project.shortDescription,
    url: workUrl,
    inLanguage: "en",
    creator: {
      "@id": MAIN_ORGANIZATION_ID,
    },
    about: project.category || project.trackLabel,
    keywords: project.servicesDelivered,
    spatialCoverage: {
      "@type": "Place",
      name: project.countryMarket,
    },
    datePublished: project.publishedAt || undefined,
    dateModified: project.updatedAt || project.publishedAt || undefined,
  });
}

export function buildPortfolioGraphJsonLd(
  catalog: PortfolioCatalogResult
): Record<string, unknown> {
  const creativeWorks = catalog.projects.map(buildPortfolioCreativeWorkNode);

  return {
    "@context": "https://schema.org",
    "@graph": [
      compactObject({
        "@type": "Organization",
        "@id": MAIN_ORGANIZATION_ID,
        name: "TalentWave Digital",
        url: MAIN_SITE_ORIGIN,
        email: PORTFOLIO_CONTACT.email,
        telephone: PORTFOLIO_CONTACT.phoneDisplay,
        address: {
          "@type": "PostalAddress",
          streetAddress: PORTFOLIO_CONTACT.address,
          addressLocality: "Surat",
          addressRegion: "Gujarat",
          addressCountry: "IN",
        },
        sameAs: PORTFOLIO_SOCIAL_LINKS.map((s) => s.href),
      }),
      {
        "@type": "WebSite",
        "@id": PORTFOLIO_WEBSITE_ID,
        name: "TalentWave Digital Portfolio",
        url: PORTFOLIO_SITE_ORIGIN,
        inLanguage: "en",
        publisher: {
          "@id": MAIN_ORGANIZATION_ID,
        },
      },
      {
        "@type": "CollectionPage",
        "@id": PORTFOLIO_COLLECTION_ID,
        name: "TalentWave Digital — Client Portfolio & Case Showcase",
        description:
          "Verified client portfolio showcasing SEO, Web Development, Social Media, Google Ads, AI Jewellery Shoots, and AI Reels partnerships across India and Australia.",
        url: PORTFOLIO_SITE_ORIGIN,
        inLanguage: "en",
        isPartOf: {
          "@id": PORTFOLIO_WEBSITE_ID,
        },
        about: {
          "@id": MAIN_ORGANIZATION_ID,
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: creativeWorks.length,
          itemListElement: creativeWorks.map((work, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            item: work,
          })),
        },
      },
    ],
  };
}
