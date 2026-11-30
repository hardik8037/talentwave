import * as React from "react";
import type { Metadata } from "next";
import { AboutHero } from "@/components/about/about-hero";
import { AboutWhoWeAre } from "@/components/about/about-who-we-are";
import { AboutPhilosophy } from "@/components/about/about-philosophy";
import { AboutProcess } from "@/components/about/about-process";
import { AboutDifference } from "@/components/about/about-difference";
import { AboutCta } from "@/components/about/about-cta";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About Us — Talentwave Digital | Connected Growth Agency",
  description:
    "Talentwave Digital combines strategy, creativity, performance marketing, and modern engineering together to turn ambition into measurable digital advantage.",
  alternates: {
    canonical: "https://talentwavedigital.com/about",
  },
  openGraph: {
    title: "About Us — Talentwave Digital | Connected Growth Agency",
    description:
      "A digital marketing agency bringing strategy, creativity and technology together to help businesses build stronger brands, reach the right audiences and grow with purpose.",
    url: "https://talentwavedigital.com/about",
    siteName: siteConfig.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Us — Talentwave Digital | Connected Growth Agency",
    description:
      "A digital marketing agency bringing strategy, creativity and technology together to help businesses build stronger brands, reach the right audiences and grow with purpose.",
  },
};

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Talentwave Digital",
    description:
      "Talentwave Digital is a digital marketing agency bringing strategy, creativity and technology together to help businesses build stronger brands, reach the right audiences and grow with purpose.",
    url: "https://talentwavedigital.com/about",
    mainEntity: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
      tagline: siteConfig.tagline,
      description: siteConfig.description,
      email: siteConfig.contact.email,
    },
  };

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* SECTION 01 — ABOUT HERO */}
      <AboutHero />

      {/* SECTION 02 — WHO WE ARE & CONNECTED DISCIPLINES */}
      <AboutWhoWeAre />

      {/* SECTION 03 — OUR PHILOSOPHY */}
      <AboutPhilosophy />

      {/* SECTION 04 — HOW WE WORK */}
      <AboutProcess />

      {/* SECTION 05 — WHAT MAKES OUR APPROACH DIFFERENT */}
      <AboutDifference />

      {/* SECTION 06 — CLOSING CTA */}
      <AboutCta />
    </main>
  );
}

