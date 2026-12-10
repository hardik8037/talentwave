import * as React from "react";
import type { Metadata } from "next";
import { HeroSection } from "@/components/home/hero-section";
import { AgencyIntro } from "@/components/home/agency-intro";
import { ServicesOverview } from "@/components/home/services-overview";
import { Approach } from "@/components/home/approach";
import { WhyTalentwave } from "@/components/home/why-talentwave";
import { ProjectCta } from "@/components/home/project-cta";
import { PageAeoSummary } from "@/components/blocks/aeo-summary";
import { PageBlockRenderer } from "@/components/blocks/page-block-renderer";
import {
  getCmsConfig,
  getPageBySlugFromSource,
  getServicesCatalogFromSource,
  getSiteConfigFromSource,
} from "@/lib/cms";
import {
  buildOrganizationJsonLd,
  buildProfessionalServiceJsonLd,
  buildWebPageJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

const HOME_FALLBACK_TITLE =
  "Talentwave Digital — Different Thinking. Extraordinary Growth.";
const HOME_FALLBACK_DESCRIPTION =
  "Independent digital marketing agency combining strategy, creative thinking, technology and performance to help ambitious brands get noticed, grow faster, and stay ahead.";

export async function generateMetadata(): Promise<Metadata> {
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("home", { depth: 1 }),
    getSiteConfigFromSource(),
  ]);
  const { cmsOrigin } = getCmsConfig();

  return buildPageMetadata(page, siteConfig, {
    pathname: "/",
    cmsOrigin,
    fallbackTitle: HOME_FALLBACK_TITLE,
    fallbackDescription: HOME_FALLBACK_DESCRIPTION,
  });
}

export default async function Home() {
  const [{ page }, { config: siteConfig }, servicesCatalog] = await Promise.all([
    getPageBySlugFromSource("home", { depth: 1 }),
    getSiteConfigFromSource(),
    getServicesCatalogFromSource(),
  ]);
  const { cmsOrigin } = getCmsConfig();
  const homeGraphJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationJsonLd(siteConfig),
      buildProfessionalServiceJsonLd(siteConfig),
      buildWebSiteJsonLd(siteConfig),
      buildWebPageJsonLd({
        pathname: "/",
        canonicalOverride: page?.seoMeta?.canonicalUrl,
        name: page?.seoMeta?.seoTitle || HOME_FALLBACK_TITLE,
        description:
          page?.seoMeta?.metaDescription ||
          page?.summary ||
          HOME_FALLBACK_DESCRIPTION,
        datePublished: page?.publishedAt,
        dateModified: page?.updatedAt,
      }),
    ].map((node) => {
      const rest = { ...node };
      delete rest["@context"];
      return rest;
    }),
  };

  const cmsSections = (page?.sections ?? []).filter(
    (block) => block.blockType !== "heroSection"
  );
  const hasDynamicCmsSections = Boolean(page?.isPublished && cmsSections.length > 0);

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeGraphJsonLd) }}
      />

      {/* SECTION 01 — CINEMATIC HERO (Approved Electric Cyan 3D Experience) */}
      <HeroSection heroConfig={page?.heroConfig} />

      {/* OPTIONAL AEO EXECUTIVE SUMMARY */}
      <PageAeoSummary aeo={page?.aeo} />

      {hasDynamicCmsSections ? (
        cmsSections.map((block, idx) => {
          const key = block.id ?? `${block.blockType}-${idx}`;
          return (
            <div key={key} className="content-deferred">
              <PageBlockRenderer
                block={block}
                site={siteConfig}
                cmsOrigin={cmsOrigin}
                services={servicesCatalog.services}
              />
            </div>
          );
        })
      ) : (
        <>
          <div className="content-deferred">
            <AgencyIntro />
          </div>
          <div className="content-deferred">
            <ServicesOverview />
          </div>
          <div className="content-deferred">
            <Approach />
          </div>
          <div className="content-deferred">
            <WhyTalentwave />
          </div>
          <div className="content-deferred">
            <ProjectCta site={siteConfig} />
          </div>
        </>
      )}
    </main>
  );
}
