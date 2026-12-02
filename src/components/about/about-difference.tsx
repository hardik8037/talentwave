"use client";

import * as React from "react";
import { Check, X, Shield } from "lucide-react";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import type { CmsPageBlockByType } from "@/lib/cms";

interface AboutDifferenceProps {
  section?: CmsPageBlockByType<"comparisonTable">;
}

interface DifferencePillar {
  title: string;
  connectedApproach: string;
  traditionalAgency: string;
}

const DIFFERENCE_PILLARS: DifferencePillar[] = [
  {
    title: "Strategy and execution working together",
    connectedApproach:
      "The strategists who architect your growth roadmap directly guide execution, preventing dilution and misaligned priorities.",
    traditionalAgency:
      "High-level strategy presentations handed off to junior teams or external contractors with zero context.",
  },
  {
    title: "Creative thinking supported by data",
    connectedApproach:
      "Visual identity, messaging, and content assets are informed by customer search behavior, buying triggers, and conversion feedback.",
    traditionalAgency:
      "Subjective aesthetic decisions designed to win agency awards rather than drive qualified buyer action.",
  },
  {
    title: "Marketing and technology working as one",
    connectedApproach:
      "Ad campaigns, high-speed Next.js web experiences, and attribution telemetry are engineered within a single integrated codebase.",
    traditionalAgency:
      "Marketing campaigns pointing toward unoptimized legacy websites where tracking fails and conversions are lost.",
  },
  {
    title: "Practical automation that reduces repetitive work",
    connectedApproach:
      "Pragmatic CRM workflows, instant lead routing, and nurture sequences that ensure immediate response times without human lag.",
    traditionalAgency:
      "Manual spreadsheet exports, delayed lead follow-ups, and repetitive operational tasks that introduce pipeline friction.",
  },
  {
    title: "Focus on meaningful business outcomes",
    connectedApproach:
      "Transparent reporting centered on customer acquisition economics, pipeline health, and long-term brand equity.",
    traditionalAgency:
      "Superficial vanity metrics such as impression counts and unverified reach that do not correlate with business revenue.",
  },
];

export const AboutDifference: React.FC<AboutDifferenceProps> = ({
  section,
}) => {
  const eyebrow =
    section?.eyebrow?.trim() ||
    "WHAT SETS US APART // ARCHITECTURAL COMPARISON";
  const sectionTag = section?.sectionTag?.trim() || "05 / ADVANTAGE";
  const customHeading = section?.heading?.trim();
  const description =
    section?.description?.trim() ||
    "We designed Talentwave Digital to eliminate the common friction points that make traditional agency partnerships inefficient and frustrating.";
  const leftColumnLabel =
    section?.leftColumnLabel?.trim() || "Talentwave Digital Connected Model";
  const rightColumnLabel =
    section?.rightColumnLabel?.trim() ||
    "Traditional Fragmented Agency Model";
  const rows: DifferencePillar[] =
    section?.rows && section.rows.length > 0
      ? section.rows
      : DIFFERENCE_PILLARS;

  return (
    <section
      id="difference"
      aria-labelledby="difference-heading"
      className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        {/* Section Header */}
        <ScrollReveal direction="up" duration={500}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-8 sm:mb-12">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                {eyebrow}
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              {sectionTag}
            </span>
          </div>
        </ScrollReveal>

        {/* Narrative Intro */}
        <ScrollReveal direction="up" duration={600} delay={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-12 sm:mb-16">
            <div className="lg:col-span-8 space-y-4">
              <h2
                id="difference-heading"
                className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-primary-text leading-[1.06]"
              >
                {!customHeading ||
                customHeading ===
                  "THE COMPOUND VALUE OF A connected partner." ? (
                  <>
                    THE COMPOUND VALUE OF A{" "}
                    <span className="font-editorial italic font-normal text-cyan block sm:inline">
                      connected partner
                    </span>
                    .
                  </>
                ) : (
                  customHeading
                )}
              </h2>
            </div>
            <div className="lg:col-span-4 flex items-end">
              <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Dialectic Comparative Table / Grid */}
        <ScrollReveal direction="up" duration={700} delay={150}>
          <LiquidGlassPanel
            variant="premium"
            glow={true}
            intensity="low"
            className="rounded-2xl sm:rounded-3xl border border-white/[0.1] bg-[#0A0D12]/90 overflow-hidden"
          >
            {/* Table Header */}
            <div className="grid grid-cols-1 md:grid-cols-12 border-b border-white/[0.08] p-5 sm:p-6 bg-white/[0.02]">
              <div className="hidden md:block md:col-span-4 font-mono text-xs uppercase tracking-wider text-secondary-text font-semibold">
                Operational Dimension
              </div>
              <div className="md:col-span-4 font-mono text-xs uppercase tracking-wider text-cyan font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span>{leftColumnLabel}</span>
              </div>
              <div className="hidden md:flex md:col-span-4 font-mono text-xs uppercase tracking-wider text-tertiary-text font-semibold items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary-text/50" />
                <span>{rightColumnLabel}</span>
              </div>
            </div>

            {/* Comparison Rows */}
            <div className="divide-y divide-white/[0.06]">
              {rows.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 p-5 sm:p-6 hover:bg-white/[0.02] transition-colors"
                >
                  {/* Dimension Name */}
                  <div className="md:col-span-4 space-y-1">
                    <span className="font-mono text-[10px] text-cyan block md:hidden">
                      DIMENSION 0{idx + 1}
                    </span>
                    <h3 className="font-display text-base font-bold text-primary-text">
                      {pillar.title}
                    </h3>
                  </div>

                  {/* Connected Advantage (Our Approach) */}
                  <div className="md:col-span-4 space-y-1.5 p-3.5 sm:p-4 rounded-xl bg-cyan/[0.04] border border-cyan/20">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-cyan font-bold">
                      <Check className="w-3.5 h-3.5 text-cyan shrink-0" />
                      <span>CONNECTED APPROACH</span>
                    </div>
                    <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed">
                      {pillar.connectedApproach}
                    </p>
                  </div>

                  {/* Traditional Pitfall */}
                  <div className="md:col-span-4 space-y-1.5 p-3.5 sm:p-4 rounded-xl bg-surface/30 border border-white/[0.04]">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-tertiary-text font-semibold">
                      <X className="w-3.5 h-3.5 text-tertiary-text/60 shrink-0" />
                      <span>FRAGMENTED REALITY</span>
                    </div>
                    <p className="font-body text-xs sm:text-sm text-secondary-text/75 leading-relaxed">
                      {pillar.traditionalAgency}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Guarantee Footnote */}
            <div className="p-5 sm:p-6 border-t border-white/[0.08] bg-white/[0.01] flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-tertiary-text">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan" />
                <span>Zero vendor lock-in · Full client IP and codebase ownership</span>
              </div>
              <span className="text-secondary-text">Built for long-term compounding partnership</span>
            </div>
          </LiquidGlassPanel>
        </ScrollReveal>
      </div>
    </section>
  );
};
