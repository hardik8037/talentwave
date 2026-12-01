import * as React from "react";
import type { Metadata } from "next";
import { HeroSection } from "@/components/home/hero-section";
import { AgencyIntro } from "@/components/home/agency-intro";
import { ServicesOverview } from "@/components/home/services-overview";
import { SelectedWork } from "@/components/home/selected-work";
import { Approach } from "@/components/home/approach";
import { WhyTalentwave } from "@/components/home/why-talentwave";
import { ProjectCta } from "@/components/home/project-cta";
import { getSiteConfigFromSource } from "@/lib/cms";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo/jsonld";

export const metadata: Metadata = {
  title: "Talentwave Digital — Different Thinking. Extraordinary Growth.",
  description:
    "Independent digital marketing agency combining strategy, creative thinking, technology and performance to help ambitious brands get noticed, grow faster, and stay ahead.",
  alternates: {
    canonical: "https://talentwavedigital.com",
  },
  openGraph: {
    title: "Talentwave Digital — Different Thinking. Extraordinary Growth.",
    description:
      "We help brands get noticed, grow faster, and stay ahead through connected strategy, creative engineering, and measurable performance marketing.",
    url: "https://talentwavedigital.com",
    siteName: "Talentwave Digital",
    locale: "en_US",
    type: "website",
  },
};

export default async function Home() {
  const { config: siteConfig } = await getSiteConfigFromSource();
  const organizationJsonLd = buildOrganizationJsonLd(siteConfig);
  const webSiteJsonLd = buildWebSiteJsonLd(siteConfig);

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
      <HeroSection />

      {/* SECTION 02 — AGENCY INTRODUCTION (Emerges naturally from smoke dispersal) */}
      <div className="content-deferred">
        <AgencyIntro />
      </div>

      {/* SECTION 03 — SERVICES / WHAT WE DO (5 Strategic Categories) */}
      <div className="content-deferred">
        <ServicesOverview />
      </div>

      {/* SECTION 04 — SELECTED WORK (Editorial Case Architecture) */}
      <div className="content-deferred">
        <SelectedWork />
      </div>

      {/* SECTION 05 — OUR APPROACH (5-Stage Connected Methodology) */}
      <div className="content-deferred">
        <Approach />
      </div>

      {/* SECTION 06 — WHY TALENTWAVE (5 Foundational Principles) */}
      <div className="content-deferred">
        <WhyTalentwave />
      </div>

      {/* SECTION 07 — PROJECT ENQUIRY / CONVERSION */}
      <div className="content-deferred">
        <ProjectCta />
      </div>
    </main>
  );
}
