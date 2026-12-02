"use client";

import * as React from "react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import type { CmsPageBlockByType } from "@/lib/cms";

interface AboutPhilosophyProps {
  section?: CmsPageBlockByType<"principleRows">;
}

interface PhilosophyItem {
  number: string;
  principle: string;
  thesis: string;
  practiceProof: string;
  tag: string;
}

const PHILOSOPHIES: PhilosophyItem[] = [
  {
    number: "01",
    principle: "Strategy before execution.",
    thesis:
      "Activity without direction is merely expensive noise. We analyze audience intent, market positioning, and channel unit economics before spending budget or writing a line of code.",
    practiceProof:
      "Every campaign, redesign, or automation sprint starts with documented commercial hypotheses and verified customer journey mapping.",
    tag: "COMMERCIAL FOUNDATION",
  },
  {
    number: "02",
    principle: "Creativity with a clear purpose.",
    thesis:
      "Aesthetics that do not convert are merely decorative. We believe authentic creative craft should arrest attention, clarify complex value propositions, and drive decisive buyer action.",
    practiceProof:
      "Our copy, visual identity, and video assets are built specifically around customer buying objections and decision triggers.",
    tag: "PERSUASION ARCHITECTURE",
  },
  {
    number: "03",
    principle: "Technology that solves real problems.",
    thesis:
      "We never adopt tools or frameworks for novelty. We build high-performance web applications, headless systems, and automated pipelines that remove friction and accelerate speed.",
    practiceProof:
      "Engineered on Next.js with sub-second Core Web Vitals, accessible semantic code, and reliable CRM workflow integrations.",
    tag: "ENGINEERING CRAFT",
  },
  {
    number: "04",
    principle: "Performance that can be measured.",
    thesis:
      "Vanity metrics produce false comfort, not revenue. We evaluate success through customer acquisition cost, conversion rate, qualified sales pipeline, and compounding commercial return.",
    practiceProof:
      "Multi-touch attribution infrastructure and transparent reporting without hidden fees, vanity statistics, or opaque reporting.",
    tag: "MEASURABLE METRICS",
  },
  {
    number: "05",
    principle: "Continuous learning and improvement.",
    thesis:
      "No digital presence or marketing engine is ever finished. Markets evolve, consumer behaviors shift, and platform algorithms change. The best digital assets are dynamic systems.",
    practiceProof:
      "Ongoing A/B conversion experimentation, search intent tracking, and iterative sprint cycles that compound your competitive advantage.",
    tag: "COMPOUNDING EVOLUTION",
  },
];

export const AboutPhilosophy: React.FC<AboutPhilosophyProps> = ({
  section,
}) => {
  const eyebrow =
    section?.eyebrow?.trim() || "OUR PHILOSOPHY // 5 FOUNDATIONAL PRINCIPLES";
  const sectionTag = section?.sectionTag?.trim() || "03 / PRINCIPLES";
  const customHeading = section?.heading?.trim();
  const description =
    section?.description?.trim() ||
    "Visibility without intent burns budget. We believe in building digital systems where strategic rigor, artistic craft, and measurable performance reinforce one another.";
  const items: PhilosophyItem[] =
    section?.items && section.items.length > 0
      ? section.items.map((item, idx) => ({
          number: item.stepLabel?.trim() || String(idx + 1).padStart(2, "0"),
          principle: item.title,
          thesis: item.description,
          practiceProof: item.statement?.trim() || "",
          tag: item.tag?.trim() || `PRINCIPLE ${idx + 1}`,
        }))
      : PHILOSOPHIES;

  return (
    <section
      id="philosophy"
      aria-labelledby="philosophy-heading"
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
                id="philosophy-heading"
                className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-primary-text leading-[1.06]"
              >
                {!customHeading ||
                customHeading ===
                  "GOOD MARKETING IS NEVER just about being seen." ? (
                  <>
                    GOOD MARKETING IS NEVER{" "}
                    <span className="font-editorial italic font-normal text-cyan block sm:inline">
                      just about being seen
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

        {/* Distinctive Typographic Editorial Cadence */}
        <div className="space-y-6 sm:space-y-8">
          {items.map((item, idx) => (
            <ScrollReveal
              key={item.number}
              direction="up"
              duration={650}
              delay={idx * 80}
            >
              <div className="group relative p-6 sm:p-10 rounded-2xl sm:rounded-3xl bg-surface/30 border border-white/[0.06] hover:border-cyan/35 hover:bg-white/[0.03] transition-all duration-300">
                {/* Specular Ambient Edge */}
                <div
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
                  {/* Left Column: Number & Tag (3 Cols) */}
                  <div className="lg:col-span-3 space-y-2">
                    <span className="font-display text-4xl sm:text-5xl font-bold text-cyan/70 group-hover:text-cyan group-hover:translate-x-1 transition-all duration-200 block font-mono">
                      {item.number}
                    </span>
                    <span className="font-mono text-[10px] tracking-widest text-secondary-text/80 uppercase block">
                      {item.tag}
                    </span>
                  </div>

                  {/* Center Column: Principle Headline & Thesis (5 Cols) */}
                  <div className="lg:col-span-5 space-y-3">
                    <h3 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-primary-text group-hover:text-cyan transition-colors leading-snug">
                      {item.principle}
                    </h3>
                    <p className="font-body text-sm sm:text-base text-secondary-text leading-relaxed">
                      {item.thesis}
                    </p>
                  </div>

                  {/* Right Column: In-Practice Proof Panel (4 Cols) */}
                  <div className="lg:col-span-4 p-4 sm:p-5 rounded-xl bg-[#08090B]/60 border border-white/[0.04] space-y-2">
                    <span className="font-mono text-[11px] text-cyan uppercase tracking-wider block font-semibold">
                      IN PRACTICE
                    </span>
                    <p className="font-body text-xs sm:text-sm text-secondary-text/90 leading-relaxed">
                      {item.practiceProof}
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

