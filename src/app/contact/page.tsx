import * as React from "react";
import type { Metadata } from "next";
import { ContactHero } from "@/components/contact/contact-hero";
import { ContactFormSection } from "@/components/contact/contact-form-section";
import { ContactNextSteps } from "@/components/contact/contact-next-steps";
import { ContactClosing } from "@/components/contact/contact-closing";
import {
  findPageBlock,
  getCmsConfig,
  getPageBySlugFromSource,
  getSiteConfigFromSource,
} from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo/metadata";

const CONTACT_FALLBACK_TITLE =
  "Contact Us — Talentwave Digital | Start a Conversation";
const CONTACT_FALLBACK_DESCRIPTION =
  "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Connect with Talentwave Digital today.";

export async function generateMetadata(): Promise<Metadata> {
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("contact"),
    getSiteConfigFromSource(),
  ]);
  const { cmsOrigin } = getCmsConfig();

  return buildPageMetadata(page, siteConfig, {
    pathname: "/contact",
    cmsOrigin,
    fallbackTitle: CONTACT_FALLBACK_TITLE,
    fallbackDescription: CONTACT_FALLBACK_DESCRIPTION,
  });
}

export default async function ContactPage() {
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("contact"),
    getSiteConfigFromSource(),
  ]);

  const heroSection = findPageBlock(page, "heroSection");
  const contactFormSection = findPageBlock(page, "contactFormSection");
  const nextStepsSection = findPageBlock(page, "processSteps");
  const closingSection = findPageBlock(page, "callToAction");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${siteConfig.name}`,
    description:
      page?.summary || CONTACT_FALLBACK_DESCRIPTION,
    url: `${siteConfig.url}/contact`,
    mainEntity: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
      email: siteConfig.contact.email,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: siteConfig.contact.phoneLink,
        email: siteConfig.contact.email,
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: siteConfig.studio.address,
        addressLocality: siteConfig.studio.city || "Surat",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
    },
  };

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* SECTION 01 — CONTACT HERO */}
      <ContactHero section={heroSection} site={siteConfig} />

      {/* SECTION 02 — CONTACT DETAILS & FORM */}
      <ContactFormSection section={contactFormSection} site={siteConfig} />

      {/* SECTION 03 — WHAT HAPPENS NEXT */}
      <ContactNextSteps section={nextStepsSection} />

      {/* SECTION 04 — CLOSING STATEMENT */}
      <ContactClosing section={closingSection} />
    </main>
  );
}

