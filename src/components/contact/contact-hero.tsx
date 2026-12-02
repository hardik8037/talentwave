"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronRight,
  ArrowDown,
  ShieldCheck,
  Copy,
  Check,
  Mail,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import type { CmsMappedSiteConfig, CmsPageBlockByType } from "@/lib/cms";
import { LiquidGlassBadge, LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface ContactHeroProps {
  section?: CmsPageBlockByType<"heroSection">;
  site?: CmsMappedSiteConfig;
}

export const ContactHero: React.FC<ContactHeroProps> = ({ section, site }) => {
  const [copied, setCopied] = React.useState(false);
  const contactEmail = site?.contact.email || siteConfig.contact.email;
  const eyebrow = section?.eyebrow?.trim() || "GET IN TOUCH // TALENTWAVE DIGITAL";
  const customHeading = section?.heading?.trim();
  const subheading =
    section?.subheading?.trim() ||
    "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Tell us what you're working on. We'd love to hear from you.";
  const primaryLabel = section?.primaryCtaLabel?.trim() || "Fill Inquiry Form";
  const primaryHref = section?.primaryCtaHref?.trim() || "#inquiry-form";
  const secondaryLabel =
    section?.secondaryCtaLabel?.trim() || "Email Us Directly";
  const secondaryHref =
    section?.secondaryCtaHref?.trim() || `mailto:${contactEmail}`;
  const highlights =
    section?.highlights && section.highlights.length > 0
      ? section.highlights.map((h) => h.text).filter(Boolean)
      : [
          "Direct Senior Review",
          "Sub-24h Response SLA",
          "Mutual NDA Protection",
        ];

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-labelledby="contact-hero-heading"
      className="relative w-full min-h-[100dvh] flex flex-col justify-center bg-[#08090B] pt-28 sm:pt-36 pb-12 sm:pb-16 overflow-hidden border-b border-border-subtle/40"
    >
      {/* Background Ambience: Subtle Electric Cyan & Violet Radial Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[550px] pointer-events-none -z-10 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(12,192,253,0.12) 0%, rgba(59,10,107,0.06) 50%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10">
        {/* Breadcrumb Trail */}
        <ScrollReveal direction="down" duration={500} distance={12}>
          <nav aria-label="Breadcrumb" className="mb-5 sm:mb-6">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-xs text-secondary-text">
              <li>
                <Link href="/" className="hover:text-cyan transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
              </li>
              <li className="text-cyan font-medium" aria-current="page">
                Contact
              </li>
            </ol>
          </nav>
        </ScrollReveal>

        {/* Hero Grid: 12-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
          {/* Left Column: Monumental Editorial Narrative (7 Cols) */}
          <div className="lg:col-span-7">
            <ScrollReveal direction="up" duration={700} delay={100} className="space-y-4 sm:space-y-6">
              {/* Eyebrow Badge */}
              <div className="flex items-center gap-3">
                <LiquidGlassBadge variant="cyan" size="sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
                  <span>{eyebrow}</span>
                </LiquidGlassBadge>
              </div>

              {/* Monumental Headline */}
              <h1
                id="contact-hero-heading"
                className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-primary-text leading-[1.02]"
              >
                {!customHeading ||
                customHeading === "LET'S MAKE SOMETHING meaningful HAPPEN." ? (
                  <>
                    LET&apos;S MAKE SOMETHING{" "}
                    <span className="font-editorial italic font-normal text-cyan">
                      meaningful
                    </span>{" "}
                    HAPPEN.
                  </>
                ) : (
                  customHeading
                )}
              </h1>

              {/* Supporting Narrative */}
              <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
                {subheading}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 sm:pt-6">
                <a href={primaryHref} className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto px-8"
                    rightIcon={<ArrowDown className="w-4 h-4" />}
                  >
                    {primaryLabel}
                  </Button>
                </a>

                <a href={secondaryHref} className="w-full sm:w-auto">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto px-8"
                    rightIcon={<Mail className="w-4 h-4 text-cyan" />}
                  >
                    {secondaryLabel}
                  </Button>
                </a>
              </div>

              {/* Verified Quality Commitments */}
              <div className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center gap-6 text-xs font-mono text-tertiary-text">
                {highlights.map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Liquid Glass Architecture Panel (5 Cols) */}
          <div className="lg:col-span-5 lg:pt-2">
            <ScrollReveal direction="up" duration={750} delay={200}>
              <LiquidGlassPanel
                variant="default"
                glow={true}
                intensity="medium"
                className="p-7 sm:p-9 space-y-6"
              >
                {/* Card Header */}
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
                  <div className="space-y-1">
                    <span className="font-mono text-xs text-cyan uppercase tracking-widest block">
                      CLIENT INTAKE ARCHITECTURE
                    </span>
                    <span className="font-display text-lg sm:text-xl font-bold text-primary-text">
                      Direct Agency Connect
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-xl border border-cyan/30 bg-[#08090B]/60 flex items-center justify-center text-cyan shadow-[0_0_16px_rgba(12,192,253,0.2)]">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan" />
                    </span>
                  </div>
                </div>

                {/* Engagement Channels Checklist */}
                <div className="space-y-3">
                  <span className="font-mono text-xs text-secondary-text uppercase tracking-wider block">
                    Available Engagement Pathways
                  </span>
                  <ul className="space-y-2.5">
                    {/* Item 01 */}
                    <li>
                      <a
                        href="#inquiry-form"
                        className="group flex items-center justify-between p-3 rounded-lg bg-surface/40 border border-white/[0.04] hover:border-cyan/30 hover:bg-surface/70 transition-all text-xs font-mono"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-cyan/10 border border-cyan/20 flex items-center justify-center text-cyan text-[10px] shrink-0 font-bold group-hover:bg-cyan group-hover:text-black transition-colors">
                            01
                          </span>
                          <span className="text-primary-text truncate font-medium">
                            Structured Project Inquiry
                          </span>
                        </div>
                        <span className="text-[11px] text-cyan/70 group-hover:text-cyan shrink-0 ml-2 flex items-center gap-1 font-mono">
                          <span>Form</span>
                          <ArrowDown className="w-3 h-3 group-hover:translate-y-0.5 transition-transform" />
                        </span>
                      </a>
                    </li>

                    {/* Item 02 */}
                    <li>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="group w-full flex items-center justify-between p-3 rounded-lg bg-surface/40 border border-white/[0.04] hover:border-cyan/30 hover:bg-surface/70 transition-all text-xs font-mono text-left cursor-pointer"
                        title="Click to copy email address"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-cyan/10 border border-cyan/20 flex items-center justify-center text-cyan text-[10px] shrink-0 font-bold group-hover:bg-cyan group-hover:text-black transition-colors">
                            02
                          </span>
                          <div className="truncate">
                            <span className="text-primary-text block truncate font-medium">
                              Direct Email Dispatch
                            </span>
                            <span className="text-[10px] text-secondary-text truncate block">
                              {contactEmail}
                            </span>
                          </div>
                        </div>
                        <span className="text-[11px] shrink-0 ml-2 flex items-center gap-1 text-cyan/80 group-hover:text-cyan font-mono">
                          {copied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </span>
                      </button>
                    </li>

                    {/* Item 03 */}
                    <li>
                      <a
                        href="#inquiry-form"
                        className="group flex items-center justify-between p-3 rounded-lg bg-surface/40 border border-white/[0.04] hover:border-cyan/30 hover:bg-surface/70 transition-all text-xs font-mono"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-cyan/10 border border-cyan/20 flex items-center justify-center text-cyan text-[10px] shrink-0 font-bold group-hover:bg-cyan group-hover:text-black transition-colors">
                            03
                          </span>
                          <span className="text-primary-text truncate font-medium">
                            1-on-1 Discovery Consultation
                          </span>
                        </div>
                        <span className="text-[11px] text-cyan/70 group-hover:text-cyan shrink-0 ml-2 flex items-center gap-1 font-mono">
                          <span>Schedule</span>
                          <ArrowDown className="w-3 h-3 group-hover:translate-y-0.5 transition-transform" />
                        </span>
                      </a>
                    </li>

                    {/* Item 04 */}
                    <li className="flex items-center justify-between p-3 rounded-lg bg-surface/40 border border-white/[0.04] text-xs font-mono">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-5 h-5 rounded-md bg-cyan/10 border border-cyan/20 flex items-center justify-center text-cyan text-[10px] shrink-0 font-bold">
                          04
                        </span>
                        <span className="text-primary-text truncate">
                          Sub-24h Response Window
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-mono shrink-0 ml-2 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                        Guaranteed
                      </span>
                    </li>

                    {/* Item 05 */}
                    <li className="flex items-center justify-between p-3 rounded-lg bg-surface/40 border border-white/[0.04] text-xs font-mono">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-5 h-5 rounded-md bg-cyan/10 border border-cyan/20 flex items-center justify-center text-cyan text-[10px] shrink-0 font-bold">
                          05
                        </span>
                        <span className="text-primary-text truncate">
                          Strict NDA & Privacy Protocol
                        </span>
                      </div>
                      <span className="text-[10px] text-cyan font-mono shrink-0 ml-2 bg-cyan/10 border border-cyan/20 px-2 py-0.5 rounded">
                        Protected
                      </span>
                    </li>
                  </ul>
                </div>

                {/* Quality Guarantee Footnote */}
                <div className="pt-4 border-t border-white/[0.08] flex items-center gap-3 text-xs text-tertiary-text font-mono">
                  <ShieldCheck className="w-4 h-4 text-cyan shrink-0" />
                  <span>Transparent Guidance · Direct Partner Communication</span>
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};

