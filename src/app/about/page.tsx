import * as React from "react";
import type { Metadata } from "next";
import { AboutHero } from "@/components/about/about-hero";
import { AboutWhoWeAre } from "@/components/about/about-who-we-are";
import { AboutPhilosophy } from "@/components/about/about-philosophy";
import { AboutProcess } from "@/components/about/about-process";
import { AboutDifference } from "@/components/about/about-difference";
import { AboutCta } from "@/components/about/about-cta";
import {
  findPageBlock,
  getCmsConfig,
  getPageBySlugFromSource,
  getSiteConfigFromSource,
} from "@/lib/cms";
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

const ABOUT_FALLBACK_TITLE =
  "About Us — Talentwave Digital | Connected Growth Agency";
const ABOUT_FALLBACK_DESCRIPTION =
  "Talentwave Digital combines strategy, creativity, performance marketing, and modern engineering together to turn ambition into measurable digital advantage.";

export async function generateMetadata(): Promise<Metadata> {
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("about"),
    getSiteConfigFromSource(),
  ]);
  const { cmsOrigin } = getCmsConfig();

  return buildPageMetadata(page, siteConfig, {
    pathname: "/about",
    cmsOrigin,
    fallbackTitle: ABOUT_FALLBACK_TITLE,
    fallbackDescription: ABOUT_FALLBACK_DESCRIPTION,
  });
}

export default async function AboutPage() {
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("about"),
    getSiteConfigFromSource(),
  ]);

  const heroSection = findPageBlock(page, "heroSection");
  const whoWeAreSection = findPageBlock(page, "featureGrid");
  const philosophySection = findPageBlock(page, "principleRows");
  const processSection = findPageBlock(page, "processSteps");
  const differenceSection = findPageBlock(page, "comparisonTable");
  const ctaSection = findPageBlock(page, "callToAction");

  const aboutPageJsonLd = buildWebPageJsonLd({
    pageType: "AboutPage",
    pathname: "/about",
    canonicalOverride: page?.seoMeta?.canonicalUrl,
    name: `About ${siteConfig.name}`,
    description:
      page?.summary ||
      ABOUT_FALLBACK_DESCRIPTION,
    datePublished: page?.publishedAt,
    dateModified: page?.updatedAt,
    hasBreadcrumb: true,
    mainEntity: buildOrganizationJsonLd(siteConfig),
  });
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
    ],
    "/about"
  );

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageJsonLd) }}
      />
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}

      {/* SECTION 01 — ABOUT HERO */}
      <AboutHero section={heroSection} />

      {/* SECTION 02 — WHO WE ARE & CONNECTED DISCIPLINES */}
      <AboutWhoWeAre section={whoWeAreSection} />

      {/* SECTION 03 — OUR PHILOSOPHY */}
      <AboutPhilosophy section={philosophySection} />

      {/* SECTION 04 — HOW WE WORK */}
      <AboutProcess section={processSection} />

      {/* SECTION 05 — WHAT MAKES OUR APPROACH DIFFERENT */}
      <AboutDifference section={differenceSection} />

      {/* SECTION 06 — CLOSING CTA */}
      <AboutCta section={ctaSection} site={siteConfig} />
    </main>
  );
}

