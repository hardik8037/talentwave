import * as React from "react";
import type { Metadata } from "next";
import { ContactHero } from "@/components/contact/contact-hero";
import { ContactFormSection } from "@/components/contact/contact-form-section";
import { ContactNextSteps } from "@/components/contact/contact-next-steps";
import { ContactClosing } from "@/components/contact/contact-closing";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact Us — Talentwave Digital | Start a Conversation",
  description:
    "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Connect with Talentwave Digital today.",
  alternates: {
    canonical: "https://talentwavedigital.com/contact",
  },
  openGraph: {
    title: "Contact Us — Talentwave Digital | Start a Conversation",
    description:
      "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Connect with Talentwave Digital today.",
    url: "https://talentwavedigital.com/contact",
    siteName: siteConfig.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us — Talentwave Digital | Start a Conversation",
    description:
      "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Connect with Talentwave Digital today.",
  },
};

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Talentwave Digital",
    description:
      "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Connect with Talentwave Digital today.",
    url: "https://talentwavedigital.com/contact",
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
        streetAddress: "112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna",
        addressLocality: "Surat",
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
      <ContactHero />

      {/* SECTION 02 — CONTACT DETAILS & FORM */}
      <ContactFormSection />

      {/* SECTION 03 — WHAT HAPPENS NEXT */}
      <ContactNextSteps />

      {/* SECTION 04 — CLOSING STATEMENT */}
      <ContactClosing />
    </main>
  );
}

