import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import type { CmsPageBlockByType } from "@/lib/cms";

interface ApproachProps {
  section?: CmsPageBlockByType<"processSteps">;
}

interface ProcessStage {
  step: string;
  name: string;
  tagline: string;
  description: string;
  focus: string[];
}

const STAGES: ProcessStage[] = [
  {
    step: "01",
    name: "UNDERSTAND",
    tagline: "Research & Objectives",
    description:
      "We begin by listening closely to understand your business model, customer audience, market challenges, and immediate growth targets.",
    focus: ["Customer Intent Analysis", "Market Opportunity Diagnostics", "Technical & SEO Audit"],
  },
  {
    step: "02",
    name: "PLAN",
    tagline: "Strategy & Direction",
    description:
      "We choose the most effective combination of channels, messaging angles, and technical infrastructure before spending time or budget.",
    focus: ["Channel Strategy Blueprint", "Creative Direction", "Acquisition Roadmap"],
  },
  {
    step: "03",
    name: "EXECUTE",
    tagline: "Creation & Deployment",
    description:
      "Our team designs, builds, and launches your marketing campaigns, web experiences, brand assets, and automated workflows.",
    focus: ["Campaign & Ads Setup", "Website & Landing Pages", "Automation & Lead Systems"],
  },
  {
    step: "04",
    name: "IMPROVE",
    tagline: "Measurement & Growth",
    description:
      "We track real conversion data, review campaign returns, identify new opportunities, and refine your marketing systems continuously.",
    focus: ["Performance Review", "Conversion Optimization", "Iterative Scaling"],
  },
];

export const Approach: React.FC<ApproachProps> = ({ section }) => {
  const eyebrow = section?.eyebrow?.trim() || "OUR PROCESS";
  const sectionTag = section?.sectionTag?.trim() || "04 / METHODOLOGY";
  const customTitle = section?.sectionTitle?.trim();
  const description =
    section?.sectionDescription?.trim() ||
    "We operate through four clear, structured stages that keep communication straightforward and deliver predictable business outcomes.";

  const stages: ProcessStage[] =
    section?.steps && section.steps.length > 0
      ? section.steps.map((step, idx) => ({
          step: step.stepLabel?.trim() || String(idx + 1).padStart(2, "0"),
          name: step.title,
          tagline: step.tagline?.trim() || "",
          description: step.description,
          focus: (step.focusItems ?? []).map((f) => f.item).filter(Boolean),
        }))
      : STAGES;

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/50"
    >
      <div className="container-fluid">
        <ScrollReveal>
          {/* Section Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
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

        <ScrollReveal direction="up" delay={100} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-14 items-end mb-8 sm:mb-10">
          <div className="lg:col-span-8">
            <h2
              id="process-heading"
              className="font-display text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-primary-text leading-[1.08]"
            >
              {!customTitle ||
              customTitle === "From the first idea to the final result." ? (
                <>
                  From the first idea to the{" "}
                  <span className="font-editorial italic font-normal text-cyan">
                    final result
                  </span>
                  .
                </>
              ) : (
                customTitle
              )}
            </h2>
          </div>

          <div className="lg:col-span-4">
            <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
              {description}
            </p>
          </div>
        </ScrollReveal>

        {/* Connected Process Sequence with Full-Width Desktop Flow */}
        <div className="relative">
          {/* Subtle Horizontal Connecting Rail (Desktop) */}
          <div
            className="hidden lg:block absolute top-7 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan/40 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {stages.map((stg, idx) => (
              <ScrollReveal
                key={stg.step}
                direction="up"
                delay={idx * 100}
                className="h-full"
              >
                <LiquidGlassPanel
                  variant="interactive"
                  className="h-full p-6 sm:p-8 flex flex-col justify-between group relative"
                >
                {/* Desktop Step Pin */}
                <div
                  className="hidden lg:flex absolute -top-3.5 left-8 items-center justify-center w-7 h-7 rounded-full border border-cyan/40 bg-[#08090B] text-cyan group-hover:scale-110 group-hover:border-cyan group-hover:bg-cyan/20 transition-all duration-300 shadow-[0_0_12px_rgba(12,192,253,0.3)]"
                  aria-hidden="true"
                >
                  <span className="w-2 h-2 rounded-full bg-cyan" />
                </div>

                <div className="space-y-4 pt-0 lg:pt-2">
                  {/* Step Number & Tagline */}
                  <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
                    <span className="font-mono text-3xl font-bold text-cyan">
                      {stg.step}
                    </span>
                    <span className="font-mono text-xs uppercase tracking-wider text-secondary-text">
                      {stg.tagline}
                    </span>
                  </div>

                  {/* Stage Title */}
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-primary-text group-hover:text-white transition-colors leading-snug">
                    {stg.name}
                  </h3>

                  {/* Description */}
                  <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                    {stg.description}
                  </p>

                  {/* Focus Points */}
                  <div className="pt-4 border-t border-white/[0.06] space-y-2">
                    {stg.focus.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2 text-xs font-mono text-tertiary-text group-hover:text-secondary-text transition-colors"
                      >
                        <span className="text-cyan font-bold">›</span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          ))}
          </div>
        </div>

        {/* Section Footer */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-border-subtle/40">
          <p className="font-body text-xs sm:text-sm text-secondary-text">
            Clear project milestones, weekly updates, and transparent reporting at every step.
          </p>

          <Link
            href="/about#how-we-work"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan hover:text-white transition-colors shrink-0"
          >
            <span>Learn How We Work</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};
