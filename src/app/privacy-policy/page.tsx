import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Shield, Mail, MapPin } from "lucide-react";
import {
  getCmsConfig,
  getPageBySlugFromSource,
  getSiteConfigFromSource,
} from "@/lib/cms";
import {
  buildBreadcrumbJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { LexicalRenderer } from "@/components/blog/lexical-renderer";
import { LiquidGlassBadge } from "@/components/ui/liquid-glass";

const PRIVACY_FALLBACK_TITLE = "Privacy Policy — Talentwave Digital";
const PRIVACY_FALLBACK_DESCRIPTION =
  "Privacy Policy for Talentwave Digital. Learn how we handle project inquiries, protect client confidentiality, and safeguard your data.";

export async function generateMetadata(): Promise<Metadata> {
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("privacy-policy"),
    getSiteConfigFromSource(),
  ]);
  const { cmsOrigin } = getCmsConfig();

  return buildPageMetadata(page, siteConfig, {
    pathname: "/privacy-policy",
    cmsOrigin,
    fallbackTitle: PRIVACY_FALLBACK_TITLE,
    fallbackDescription: PRIVACY_FALLBACK_DESCRIPTION,
  });
}

export default async function PrivacyPolicyPage() {
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("privacy-policy"),
    getSiteConfigFromSource(),
  ]);
  const { cmsOrigin } = getCmsConfig();

  const badgeLabel = page?.legalMeta?.badgeLabel?.trim() || "LEGAL ARCHITECTURE";
  const lastUpdated = page?.legalMeta?.lastUpdatedLabel?.trim() || "November 21, 2026";
  const effectiveDate = page?.legalMeta?.effectiveDateLabel?.trim() || "November 2026";
  const pageTitle = page?.title?.trim() || "Privacy Policy";
  const showContactCard = page?.legalMeta?.showContactCard !== false;

  const privacyWebPageJsonLd = buildWebPageJsonLd({
    pathname: "/privacy-policy",
    canonicalOverride: page?.seoMeta?.canonicalUrl,
    name: page?.seoMeta?.seoTitle || PRIVACY_FALLBACK_TITLE,
    description: page?.seoMeta?.metaDescription || page?.summary || PRIVACY_FALLBACK_DESCRIPTION,
    datePublished: page?.publishedAt,
    dateModified: page?.updatedAt,
    hasBreadcrumb: true,
  });
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: pageTitle, path: "/privacy-policy" },
    ],
    "/privacy-policy"
  );

  return (
    <main className="min-h-screen bg-[#08090B] text-primary-text pt-32 pb-24 selection:bg-[#0CC0FD]/30 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(privacyWebPageJsonLd) }}
      />
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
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
              {pageTitle}
            </li>
          </ol>
        </nav>

        {/* Page Header */}
        <div className="space-y-4 border-b border-white/[0.08] pb-10 mb-12">
          <LiquidGlassBadge variant="cyan" size="sm">
            <Shield className="w-3.5 h-3.5 text-cyan mr-1.5" />
            <span>{badgeLabel}</span>
          </LiquidGlassBadge>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-text">
            {pageTitle}
          </h1>
          <p className="font-mono text-xs text-tertiary-text">
            Last Updated: {lastUpdated} · Effective Date: {effectiveDate}
          </p>
        </div>

        {/* Policy Body (CMS Lexical richText when available, verified static fallback otherwise) */}
        {page?.contentLexical ? (
          <div className="space-y-8">
            <LexicalRenderer
              content={page.contentLexical}
              cmsOrigin={cmsOrigin}
              className="space-y-6 text-secondary-text font-body text-sm sm:text-base leading-relaxed"
            />
            {showContactCard ? (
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
            ) : null}
          </div>
        ) : (
        <div className="space-y-10 text-secondary-text font-body text-sm sm:text-base leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              1. Overview & Commitment
            </h2>
            <p>
              Talentwave Digital (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) is committed to protecting the privacy and confidentiality of our clients, prospective partners, and website visitors. This Privacy Policy details how we collect, process, and safeguard information collected through our website (
              <span className="font-mono text-cyan">talentwavedigital.com</span>
              ).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              2. Information We Collect
            </h2>
            <p>
              We collect information exclusively when you voluntarily provide it through our project inquiry forms, direct email communications, or phone consultations:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-secondary-text">
              <li>
                <strong className="text-primary-text">Direct Contact Information:</strong> Full name, phone number, and work email address.
              </li>
              <li>
                <strong className="text-primary-text">Project Specifications:</strong> Brand or company name, desired service category, approximate budget tier, and project requirements.
              </li>
              <li>
                <strong className="text-primary-text">Technical Data:</strong> Standard server access logs, browser headers, and anonymized performance telemetry. We do not use intrusive third-party spyware or sell user browsing data.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              3. Purpose of Processing
            </h2>
            <p>We process your data strictly for legitimate business operations:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-secondary-text">
              <li>Reviewing project requirements and delivering tailored strategic proposals.</li>
              <li>Scheduling direct discovery consultations with senior agency partners.</li>
              <li>Executing mutual Non-Disclosure Agreements (NDAs) and client service contracts.</li>
              <li>Maintaining operational communication during active marketing and engineering engagements.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              4. Client Confidentiality & Non-Disclosure
            </h2>
            <p>
              We treat all client business models, commercial figures, marketing data, and technical architectures as strictly confidential. We never monetize, rent, or distribute client contact details to third-party data brokers or marketing lists.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight">
              5. Contact & Data Access Inquiries
            </h2>
            <p>
              If you have any questions regarding your data, or wish to request modification or deletion of submitted inquiry information, please contact our official privacy point of contact:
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
        )}
      </div>
    </main>
  );
}

