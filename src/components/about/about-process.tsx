"use client";

import * as React from "react";
import { Search, Compass, Rocket, BarChart3, CheckCircle2 } from "lucide-react";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { cn } from "@/lib/utils";
import type { CmsPageBlockByType } from "@/lib/cms";

interface AboutProcessProps {
  section?: CmsPageBlockByType<"processSteps">;
}

interface ProcessStage {
  step: string;
  name: string;
  headline: string;
  description: string;
  icon: React.ElementType;
  keyActivities: string[];
  deliverable: string;
}

const PROCESS_STAGES: ProcessStage[] = [
  {
    step: "01",
    name: "Discover",
    headline: "Understand the business, audience, goals and challenges.",
    description:
      "We begin with exhaustive diagnostics. Rather than rushing into campaign launches or interface designs, we interrogate your unit economics, current acquisition bottlenecks, customer intent patterns, and market position.",
    icon: Search,
    keyActivities: [
      "Executive stakeholder and commercial goal alignment",
      "Audience intent analysis and buyer persona mapping",
      "Current channel economics and tech stack audit",
      "Competitor and market differentiation diagnostics",
    ],
    deliverable: "Commercial Discovery Diagnostic & Opportunity Matrix",
  },
  {
    step: "02",
    name: "Strategize",
    headline: "Build a focused digital strategy and define the direction.",
    description:
      "With verified diagnostics in hand, we architect an actionable growth blueprint. We identify the highest-leverage combination of channels, messaging angles, web architecture, and automated sequences before allocating capital.",
    icon: Compass,
    keyActivities: [
      "Target channel allocation and budget efficiency model",
      "Creative and editorial positioning blueprint",
      "Technical web architecture and SEO framework",
      "Conversion funnel and lead automation workflows",
    ],
    deliverable: "Comprehensive Growth Strategy & Implementation Blueprint",
  },
  {
    step: "03",
    name: "Execute",
    headline: "Bring campaigns, creative, web experiences and automation to life.",
    description:
      "Our integrated team builds, tests, and deploys every component. Creative copywriters, Next.js engineers, and performance media buyers work concurrently, ensuring zero friction between strategy and production.",
    icon: Rocket,
    keyActivities: [
      "Next.js web engineering with sub-second page loads",
      "High-craft creative asset and copywriting production",
      "Precision ad campaign setup across Google and Meta",
      "CRM and automated messaging pipeline configuration",
    ],
    deliverable: "Fully Deployed Marketing Engine & Digital Infrastructure",
  },
  {
    step: "04",
    name: "Optimize",
    headline: "Measure performance, learn from results and improve continuously.",
    description:
      "Launch is only day one. We establish closed-loop attribution tracking, analyze real buyer interactions, and execute structured iterative sprints to reduce acquisition costs and scale qualified pipeline yield.",
    icon: BarChart3,
    keyActivities: [
      "Closed-loop multi-touch attribution analysis",
      "Conversion rate optimization (CRO) testing sprints",
      "Ad creative refresh and audience segment expansion",
      "Monthly transparent performance reviews and roadmap tuning",
    ],
    deliverable: "Ongoing Yield Optimization & Compounding Growth Telemetry",
  },
];

const STAGE_ICONS: Record<string, React.ElementType> = {
  search: Search,
  compass: Compass,
  rocket: Rocket,
  "bar-chart": BarChart3,
};

export const AboutProcess: React.FC<AboutProcessProps> = ({ section }) => {
  const stages: ProcessStage[] = React.useMemo(() => {
    if (!section?.steps || section.steps.length === 0) {
      return PROCESS_STAGES;
    }
    return section.steps.map((step, idx) => {
      const fallback = PROCESS_STAGES[idx] ?? PROCESS_STAGES[0];
      return {
        step: step.stepLabel?.trim() || String(idx + 1).padStart(2, "0"),
        name: step.title || fallback.name,
        headline: step.tagline?.trim() || fallback.headline,
        description: step.description || fallback.description,
        icon:
          (step.iconKey && STAGE_ICONS[step.iconKey]) ||
          fallback.icon ||
          Search,
        keyActivities:
          step.focusItems && step.focusItems.length > 0
            ? step.focusItems.map((f) => f.item).filter(Boolean)
            : fallback.keyActivities,
        deliverable: step.deliverable?.trim() || fallback.deliverable,
      };
    });
  }, [section]);

  const [activeStageIndex, setActiveStageIndex] = React.useState(0);
  const activeStage = stages[activeStageIndex] ?? stages[0];
  const eyebrow =
    section?.eyebrow?.trim() || "HOW WE WORK // 4-STAGE DELIVERY SYSTEM";
  const sectionTag = section?.sectionTag?.trim() || "04 / METHODOLOGY";
  const customTitle = section?.sectionTitle?.trim();
  const description =
    section?.sectionDescription?.trim() ||
    "A disciplined, sprint-based execution model designed to eliminate guesswork, accelerate launch speed, and deliver verifiable business outcomes.";

  return (
    <section
      id="how-we-work"
      aria-labelledby="process-heading"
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
                id="process-heading"
                className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-primary-text leading-[1.06]"
              >
                {!customTitle ||
                customTitle === "FROM THE FIRST IDEA TO measurable growth." ? (
                  <>
                    FROM THE FIRST IDEA TO{" "}
                    <span className="font-editorial italic font-normal text-cyan block sm:inline">
                      measurable growth
                    </span>
                    .
                  </>
                ) : (
                  customTitle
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

        {/* Interactive Milestone Progression Bar (Desktop) */}
        <div className="hidden lg:grid grid-cols-4 gap-4 mb-8">
          {stages.map((stage, idx) => {
            const isActive = idx === activeStageIndex;
            const Icon = stage.icon;

            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setActiveStageIndex(idx)}
                className={cn(
                  "p-5 rounded-2xl border text-left transition-all duration-200 cursor-pointer relative overflow-hidden",
                  isActive
                    ? "bg-cyan/[0.08] border-cyan/50 shadow-[0_0_24px_rgba(12,192,253,0.18)]"
                    : "bg-surface/30 border-white/[0.06] hover:bg-white/[0.03] hover:border-white/[0.12]"
                )}
              >
                {/* Active Indicator Top Specular Bar */}
                {isActive && (
                  <div
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-cyan to-transparent"
                    aria-hidden="true"
                  />
                )}

                <div className="flex items-center justify-between mb-3">
                  <span
                    className={cn(
                      "font-mono text-sm font-bold transition-colors",
                      isActive ? "text-cyan" : "text-tertiary-text"
                    )}
                  >
                    STAGE {stage.step}
                  </span>
                  <div
                    className={cn(
                      "w-7 h-7 rounded-lg flex items-center justify-center border transition-all",
                      isActive
                        ? "border-cyan/40 bg-cyan/20 text-cyan"
                        : "border-white/[0.08] bg-white/[0.04] text-secondary-text"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="font-display text-lg font-bold text-primary-text mb-1">
                  {stage.name}
                </div>
                <p className="font-body text-xs text-secondary-text/80 line-clamp-2">
                  {stage.headline}
                </p>
              </button>
            );
          })}
        </div>

        {/* Interactive Active Stage Panel (Desktop Spotlight) */}
        <div className="hidden lg:block">
          <LiquidGlassPanel
            variant="premium"
            glow={true}
            intensity="high"
            className="p-8 sm:p-12 rounded-3xl border border-white/[0.12] bg-[#0A0D12]/95"
          >
            <div className="grid grid-cols-12 gap-10 items-start">
              {/* Left Side: Stage Context & Narrative (7 Cols) */}
              <div className="col-span-7 space-y-6">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-cyan/10 border border-cyan/30 text-cyan text-xs font-mono font-bold">
                    MILESTONE {activeStage.step} • {activeStage.name.toUpperCase()}
                  </span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary-text leading-snug">
                  {activeStage.headline}
                </h3>

                <p className="font-body text-base text-secondary-text leading-relaxed">
                  {activeStage.description}
                </p>

                {/* Verified Deliverable Badge */}
                <div className="p-4 rounded-xl bg-surface/80 border border-cyan/25 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="font-mono text-[10px] text-tertiary-text uppercase tracking-widest block">
                      STAGE DELIVERABLE
                    </span>
                    <span className="font-mono text-sm text-cyan font-semibold">
                      {activeStage.deliverable}
                    </span>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-cyan shrink-0" />
                </div>
              </div>

              {/* Right Side: Key Activities Checklist (5 Cols) */}
              <div className="col-span-5 space-y-4 p-6 rounded-2xl bg-surface/40 border border-white/[0.06]">
                <span className="font-mono text-xs text-cyan uppercase tracking-wider block font-semibold">
                  Core Stage Activities
                </span>
                <ul className="space-y-3">
                  {activeStage.keyActivities.map((activity, idx) => (
                    <li
                      key={activity}
                      className="flex items-start gap-3 text-xs font-mono text-primary-text/90"
                    >
                      <span className="w-5 h-5 rounded-md bg-cyan/10 border border-cyan/20 flex items-center justify-center text-cyan text-[10px] font-bold shrink-0 mt-0.5">
                        0{idx + 1}
                      </span>
                      <span className="leading-relaxed">{activity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </LiquidGlassPanel>
        </div>

        {/* Mobile / Tablet Accordion-like Stacked Cards */}
        <div className="lg:hidden space-y-4">
          {stages.map((stage) => {
            const Icon = stage.icon;

            return (
              <div
                key={stage.step}
                className="p-6 rounded-2xl bg-surface/40 border border-white/[0.08] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-cyan/15 text-cyan border border-cyan/30 flex items-center justify-center font-mono text-xs font-bold">
                      {stage.step}
                    </span>
                    <span className="font-display text-lg font-bold text-primary-text">
                      {stage.name}
                    </span>
                  </div>
                  <Icon className="w-4 h-4 text-cyan" />
                </div>

                <p className="font-body text-sm text-secondary-text leading-relaxed">
                  {stage.description}
                </p>

                <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                  <span className="font-mono text-[10px] text-cyan uppercase tracking-wider block font-semibold">
                    Core Activities
                  </span>
                  <ul className="space-y-2">
                    {stage.keyActivities.map((act) => (
                      <li
                        key={act}
                        className="flex items-start gap-2 text-xs font-mono text-primary-text/90"
                      >
                        <span className="text-cyan">•</span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2">
                  <span className="font-mono text-[10px] text-tertiary-text block uppercase">
                    Deliverable
                  </span>
                  <span className="font-mono text-xs text-cyan font-semibold block">
                    {stage.deliverable}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
