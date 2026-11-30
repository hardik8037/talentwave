import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, FileText, Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import { LiquidGlassBadge } from "@/components/ui/liquid-glass";

export const metadata: Metadata = {
  title: "Terms of Service — Talentwave Digital",
  description:
    "Terms of Service for Talentwave Digital. Guidelines, intellectual property rights, and terms governing client agency engagements.",
  alternates: {
    canonical: "https://talentwavedigital.com/terms",
  },
  openGraph: {
    title: "Terms of Service — Talentwave Digital",
    description:
      "Terms of Service for Talentwave Digital. Guidelines, intellectual property rights, and terms governing client agency engagements.",
    url: "https://talentwavedigital.com/terms",
    siteName: siteConfig.name,
    type: "website",
  },
};

export default function TermsOfServicePage() {
  const lastUpdated = "November 21, 2026";

  return (
    <main className="min-h-screen bg-[#08090B] text-primary-text pt-32 pb-24 selection:bg-[#0CC0FD]/30 selection:text-white">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 max-w-4xl mx-auto">
        {/* Breadcrumb Trail */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 font-mono text-xs text-secondary-text">
            <li>
              <Link href="/" className="hover:text-cyan transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
            </li>
            <li className="text-cyan font-medium" aria-current="page">
              Terms of Service
            </li>
          </ol>
        </nav>

        {/* Page Header */}
        <div className="space-y-4 border-b border-white/[0.08] pb-10 mb-12">
          <LiquidGlassBadge variant="cyan" size="sm">
            <FileText className="w-3.5 h-3.5 text-cyan mr-1.5" />
            <span>TERMS ARCHITECTURE</span>
          </LiquidGlassBadge>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-text">
            Terms of Service
          </h1>
          <p className="font-mono text-xs text-tertiary-text">
            Last Updated: {lastUpdated} · Effective Date: November 2026
          </p>
        </div>

        {/* Terms Body */}
        <div className="space-y-10 text-secondary-text font-body text-sm sm:text-base leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using the website of Talentwave Digital (&quot;Talentwave&quot;, &quot;we&quot;, &quot;us&quot;), you acknowledge that you have read, understood, and agree to be bound by these Terms of Service. If you do not agree to these terms, please refrain from using our digital properties.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              2. Agency Services & Engagements
            </h2>
            <p>
              Talentwave Digital provides professional digital marketing, creative engineering, performance advertising, SEO, and brand growth services. The specific scope, deliverables, payment terms, and timelines for each engagement are governed by executed Statement of Work (SOW) agreements between Talentwave Digital and the client.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              3. Intellectual Property Rights
            </h2>
            <p>
              All original code, 3D assets, animations, design system tokens, typography treatments, and editorial content published on this website are the proprietary intellectual property of Talentwave Digital, protected under international copyright and trademark laws. Unsanctioned scraping, reproduction, or duplication is prohibited.
            </p>
            <p>
              For client projects: Upon full settlement of contractual invoices, all bespoke creative deliverables, campaign assets, and custom codebases are transferred to the client as stipulated in the formal engagement agreement.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              4. Warranties & Disclaimers
            </h2>
            <p>
              While we engineer high-performance marketing and technical solutions using industry-leading methodologies, advertising performance and algorithmic organic search results are inherently influenced by third-party platform conditions (e.g., Google, Meta, algorithm changes, competitive auctions). We do not provide fraudulent or fictitious guarantees.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              5. Governing Law & Contact
            </h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of India. Any legal proceedings arising out of these terms shall be subject to the exclusive jurisdiction of the competent courts in Surat, Gujarat.
            </p>
            <div className="p-5 rounded-xl bg-surface/60 border border-white/[0.08] space-y-2.5 mt-4">
              <div className="font-display font-semibold text-primary-text">
                {siteConfig.name}
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-secondary-text">
                <MapPin className="w-3.5 h-3.5 text-cyan shrink-0" />
                <a
                  href={siteConfig.studio.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan transition-colors"
                >
                  {siteConfig.studio.address}
                </a>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-secondary-text">
                <Mail className="w-3.5 h-3.5 text-cyan shrink-0" />
                <a
                  href={siteConfig.contact.emailLink}
                  className="hover:text-cyan transition-colors"
                >
                  {siteConfig.contact.email}
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

