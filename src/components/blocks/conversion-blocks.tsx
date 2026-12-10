import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Check, ChevronDown } from "lucide-react";
import {
  resolveCmsMediaUrl,
  sanitizeCmsHref,
  type CmsMappedService,
  type CmsPageBlockByType,
} from "@/lib/cms";
import { Button } from "@/components/ui/button";
import { LiquidGlassBadge, LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { cn } from "@/lib/utils";
import { BlockSectionHeader, SafeCmsLink } from "./block-helpers";

/**
 * Dynamic services catalog grid or compact editorial list pulled from CMS published services.
 */
export const ServicesShowcaseBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"servicesShowcase">;
  services: CmsMappedService[];
}> = ({ block, services }) => {
  const selectedIds = new Set(
    (block.selectedServices ?? []).map((item) =>
      typeof item === "string" ? item : String(item.id)
    )
  );
  const selectedSlugs = new Set(
    (block.selectedServices ?? [])
      .map((item) => (typeof item === "object" && item ? item.slug : undefined))
      .filter((s): s is string => Boolean(s))
  );

  const visibleServices =
    block.useAllPublishedServices !== false ||
    (selectedIds.size === 0 && selectedSlugs.size === 0)
      ? services
      : services.filter(
          (svc) =>
            (svc.cmsId ? selectedIds.has(svc.cmsId) : false) ||
            selectedSlugs.has(svc.slug)
        );

  if (visibleServices.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      <div className="container-fluid space-y-10">
        <BlockSectionHeader
          eyebrow={block.eyebrow}
          sectionTag={block.sectionTag}
          heading={block.heading}
          highlightedPhrase={block.highlightedPhrase}
          description={block.description}
          action={
            block.ctaLabel ? (
              <SafeCmsLink
                href={block.ctaHref}
                fallbackHref="/services"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan hover:text-white transition-colors"
              >
                <span>{block.ctaLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </SafeCmsLink>
            ) : null
          }
        />

        {block.layoutVariant === "editorial-list" ? (
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {visibleServices.map((svc, idx) => (
              <Link
                key={svc.slug}
                href={`/services/${svc.slug}`}
                className="group py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] px-3 -mx-3 rounded-xl transition-colors"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="font-mono text-xs text-cyan uppercase tracking-wider">
                    {svc.serviceNumber || String(idx + 1).padStart(2, "0")} ·{" "}
                    {svc.category}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text group-hover:text-cyan transition-colors">
                    {svc.title}
                  </h3>
                  <p className="font-body text-sm text-secondary-text">
                    {svc.positioningStatement}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan shrink-0">
                  <span>Explore Capability</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleServices.map((svc, idx) => (
              <ScrollReveal key={svc.slug} direction="up" delay={idx * 45} duration={550}>
                <Link href={`/services/${svc.slug}`} className="group block h-full">
                  <LiquidGlassPanel
                    variant="interactive"
                    className="h-full p-6 sm:p-7 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-3">
                      <span className="font-mono text-xs text-cyan font-bold block">
                        {svc.serviceNumber || String(idx + 1).padStart(2, "0")} ·{" "}
                        {svc.category}
                      </span>
                      <h3 className="font-display text-xl font-bold text-primary-text group-hover:text-cyan transition-colors">
                        {svc.title}
                      </h3>
                      <p className="font-body text-sm text-secondary-text leading-relaxed">
                        {svc.positioningStatement}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan pt-2 border-t border-white/[0.06]">
                      <span>Explore Service</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </LiquidGlassPanel>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

/**
 * Editorial statistics / metrics grid with source notes.
 */
export const StatisticsSectionBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"statisticsSection">;
}> = ({ block }) => {
  const metrics = block.metrics ?? [];
  if (metrics.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      <div className="container-fluid space-y-8">
        <BlockSectionHeader
          eyebrow={block.eyebrow}
          sectionTag={block.sectionTag}
          heading={block.heading}
          description={block.description}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, idx) => (
            <ScrollReveal key={`${metric.label}-${idx}`} direction="up" delay={idx * 50} duration={550}>
              <LiquidGlassPanel variant="standard" className="h-full p-6 space-y-2.5 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="font-display text-3xl sm:text-4xl font-bold text-cyan">
                    {metric.value}
                  </div>
                  <div className="font-display text-base font-semibold text-primary-text">
                    {metric.label}
                  </div>
                  {metric.context ? (
                    <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed">
                      {metric.context}
                    </p>
                  ) : null}
                </div>
                {metric.sourceNote ? (
                  <p className="font-mono text-[10px] text-tertiary-text pt-2 border-t border-white/[0.06]">
                    {metric.sourceNote}
                  </p>
                ) : null}
              </LiquidGlassPanel>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * Verified client testimonials grid (strictly omits any unverified placeholder entries).
 */
export const TestimonialsSectionBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"testimonialsSection">;
}> = ({ block }) => {
  const verifiedItems = (block.items ?? []).filter(
    (item) => item.verifiedPermission === true
  );
  if (verifiedItems.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      <div className="container-fluid space-y-8">
        <BlockSectionHeader
          eyebrow={block.eyebrow}
          sectionTag={block.sectionTag}
          heading={block.heading}
          description={block.description}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {verifiedItems.map((item, idx) => (
            <ScrollReveal key={`${item.authorName}-${idx}`} direction="up" delay={idx * 60} duration={550}>
              <LiquidGlassPanel
                variant="standard"
                className="h-full p-6 sm:p-7 flex flex-col justify-between space-y-5"
              >
                <p className="font-body text-sm sm:text-base text-primary-text/95 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="pt-4 border-t border-white/[0.08]">
                  <div className="font-display text-sm font-bold text-primary-text">
                    {item.authorName}
                  </div>
                  {(item.authorRole || item.company) ? (
                    <div className="font-mono text-[11px] text-cyan mt-0.5">
                      {[item.authorRole, item.company].filter(Boolean).join(" · ")}
                    </div>
                  ) : null}
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * Engagement scope & pricing tier comparison grid.
 */
export const PricingSectionBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"pricingSection">;
}> = ({ block }) => {
  const tiers = block.tiers ?? [];
  if (tiers.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      <div className="container-fluid space-y-10">
        <BlockSectionHeader
          eyebrow={block.eyebrow}
          sectionTag={block.sectionTag}
          heading={block.heading}
          highlightedPhrase={block.highlightedPhrase}
          description={block.description}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {tiers.map((tier, idx) => {
            const isHighlighted = tier.highlighted === true;
            return (
              <ScrollReveal key={`${tier.name}-${idx}`} direction="up" delay={idx * 60} duration={550}>
                <LiquidGlassPanel
                  variant={isHighlighted ? "premium" : "standard"}
                  glow={isHighlighted}
                  intensity={isHighlighted ? "medium" : "low"}
                  className={cn(
                    "h-full p-6 sm:p-8 flex flex-col justify-between space-y-6",
                    isHighlighted && "border-cyan/40"
                  )}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text">
                        {tier.name}
                      </h3>
                      {tier.badge ? (
                        <LiquidGlassBadge variant="cyan" size="sm">
                          <span>{tier.badge}</span>
                        </LiquidGlassBadge>
                      ) : null}
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl sm:text-4xl font-bold text-cyan">
                        {tier.priceLabel}
                      </span>
                      {tier.billingPeriod ? (
                        <span className="font-mono text-xs text-tertiary-text">
                          {tier.billingPeriod}
                        </span>
                      ) : null}
                    </div>

                    {tier.description ? (
                      <p className="font-body text-sm text-secondary-text leading-relaxed">
                        {tier.description}
                      </p>
                    ) : null}

                    {tier.features && tier.features.length > 0 ? (
                      <ul className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                        {tier.features.map((feat, fIdx) => (
                          <li
                            key={`${feat.label}-${fIdx}`}
                            className="flex items-start gap-2.5 text-sm text-secondary-text"
                          >
                            <Check className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                            <span>{feat.label}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  {tier.ctaLabel ? (
                    <div className="pt-2">
                      <SafeCmsLink href={tier.ctaHref} fallbackHref="/contact" className="block">
                        <Button
                          variant={isHighlighted ? "primary" : "secondary"}
                          size="md"
                          fullWidth
                          rightIcon={<ArrowRight className="w-4 h-4" />}
                        >
                          {tier.ctaLabel}
                        </Button>
                      </SafeCmsLink>
                    </div>
                  ) : null}
                </LiquidGlassPanel>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/**
 * Verified client & partner logo strip.
 */
export const LogoShowcaseBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"logoShowcase">;
  cmsOrigin: string;
}> = ({ block, cmsOrigin }) => {
  const logos = block.logos ?? [];
  if (logos.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      <div className="container-fluid space-y-8">
        <BlockSectionHeader
          eyebrow={block.eyebrow}
          sectionTag={block.sectionTag}
          heading={block.heading}
          description={block.description}
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {logos.map((entry, idx) => {
            const logoUrl = resolveCmsMediaUrl(entry.logo, cmsOrigin, "");
            if (!logoUrl) {
              return null;
            }
            const safeLink = sanitizeCmsHref(entry.href);
            const panel = (
              <LiquidGlassPanel
                variant={safeLink ? "interactive" : "standard"}
                className="p-4 h-full flex flex-col items-center justify-center text-center gap-2.5"
              >
                <Image
                  src={logoUrl}
                  alt={entry.name}
                  width={160}
                  height={64}
                  className="h-12 w-auto object-contain"
                />
                <span className="font-mono text-[11px] text-secondary-text truncate max-w-full">
                  {entry.name}
                </span>
                {entry.categoryTag ? (
                  <span className="font-mono text-[10px] text-tertiary-text">
                    {entry.categoryTag}
                  </span>
                ) : null}
              </LiquidGlassPanel>
            );

            return safeLink ? (
              <SafeCmsLink
                key={`${entry.name}-${idx}`}
                href={safeLink}
                className="block h-full"
              >
                {panel}
              </SafeCmsLink>
            ) : (
              <div key={`${entry.name}-${idx}`}>{panel}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/**
 * Editorial FAQ accordion section with optional FAQPage JSON-LD marker.
 */
export const FaqSectionBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"faqSection">;
}> = ({ block }) => {
  const faqs = block.faqs ?? [];
  if (faqs.length === 0) {
    return null;
  }

  const faqJsonLd =
    block.emitFaqSchema === true
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}

      <div className="container-fluid max-w-4xl space-y-8">
        <BlockSectionHeader
          eyebrow={block.eyebrow}
          heading={block.sectionTitle || "Frequently Asked Questions"}
          description={block.description}
        />

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <LiquidGlassPanel
              key={`${faq.question}-${idx}`}
              variant="standard"
              className="p-0 overflow-hidden"
            >
              <details className="liquid-accordion group w-full">
                <summary className="flex items-center justify-between gap-4 p-6 cursor-pointer list-none">
                  <span className="font-display text-base sm:text-lg font-bold text-primary-text">
                    {faq.question}
                  </span>
                  <ChevronDown className="w-4 h-4 text-secondary-text shrink-0 group-open:rotate-180 group-open:text-cyan transition-transform" />
                </summary>
                <div className="px-6 pb-6 text-sm text-secondary-text leading-relaxed border-t border-white/[0.06] pt-4">
                  {faq.answer}
                </div>
              </details>
            </LiquidGlassPanel>
          ))}
        </div>
      </div>
    </section>
  );
};
