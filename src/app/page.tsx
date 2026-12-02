import * as React from "react";
import type { Metadata } from "next";
import { HeroSection } from "@/components/home/hero-section";
import { AgencyIntro } from "@/components/home/agency-intro";
import { ServicesOverview } from "@/components/home/services-overview";
import { SelectedWork } from "@/components/home/selected-work";
import { Approach } from "@/components/home/approach";
import { WhyTalentwave } from "@/components/home/why-talentwave";
import { ProjectCta } from "@/components/home/project-cta";
import {
  findPageBlock,
  findPageBlocksByType,
  getCmsConfig,
  getPageBySlugFromSource,
  getSiteConfigFromSource,
} from "@/lib/cms";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

const HOME_FALLBACK_TITLE =
  "Talentwave Digital — Different Thinking. Extraordinary Growth.";
const HOME_FALLBACK_DESCRIPTION =
  "Independent digital marketing agency combining strategy, creative thinking, technology and performance to help ambitious brands get noticed, grow faster, and stay ahead.";

export async function generateMetadata(): Promise<Metadata> {
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("home"),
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
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("home"),
    getSiteConfigFromSource(),
  ]);
  const { cmsOrigin } = getCmsConfig();
  const organizationJsonLd = buildOrganizationJsonLd(siteConfig);
  const webSiteJsonLd = buildWebSiteJsonLd(siteConfig);

  const featureGrids = findPageBlocksByType(page, "featureGrid");
  const agencyIntroSection =
    featureGrids.find((block) => block.layoutVariant === "pillars-3") ??
    featureGrids[0];
  const servicesOverviewSection =
    featureGrids.find((block) => block.layoutVariant === "services-pillars") ??
    featureGrids[1];
  const selectedWorkSection = findPageBlock(page, "caseShowcase");
  const approachSection = findPageBlock(page, "processSteps");
  const whySection = findPageBlock(page, "principleRows");
  const ctaSection = findPageBlock(page, "callToAction");

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      {/* SECTION 01 — CINEMATIC HERO (Approved Electric Cyan 3D Experience) */}
      <HeroSection heroConfig={page?.heroConfig} />

      {/* SECTION 02 — AGENCY INTRODUCTION (Emerges naturally from smoke dispersal) */}
      <div className="content-deferred">
        <AgencyIntro section={agencyIntroSection} />
      </div>

      {/* SECTION 03 — SERVICES / WHAT WE DO (5 Strategic Categories) */}
      <div className="content-deferred">
        <ServicesOverview section={servicesOverviewSection} />
      </div>

      {/* SECTION 04 — SELECTED WORK (Only rendered when verified cases are supplied in CMS) */}
      {selectedWorkSection?.cases && selectedWorkSection.cases.length > 0 ? (
        <div className="content-deferred">
          <SelectedWork section={selectedWorkSection} cmsOrigin={cmsOrigin} />
        </div>
      ) : null}

      {/* SECTION 05 — OUR APPROACH (Structured Connected Methodology) */}
      <div className="content-deferred">
        <Approach section={approachSection} />
      </div>

      {/* SECTION 06 — WHY TALENTWAVE (Foundational Principles) */}
      <div className="content-deferred">
        <WhyTalentwave section={whySection} />
      </div>

      {/* SECTION 07 — PROJECT ENQUIRY / CONVERSION */}
      <div className="content-deferred">
        <ProjectCta section={ctaSection} site={siteConfig} />
      </div>
    </main>
  );
}
