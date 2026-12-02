"use client";

import * as React from "react";
import { Compass, TrendingUp, Sparkles, Monitor, Cpu, CheckCircle2 } from "lucide-react";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { cn } from "@/lib/utils";
import type { CmsPageBlockByType } from "@/lib/cms";

interface AboutWhoWeAreProps {
  section?: CmsPageBlockByType<"featureGrid">;
}

interface Discipline {
  id: string;
  stepNumber: string;
  name: string;
  role: string;
  tagline: string;
  icon: React.ElementType;
  inputsFrom: string;
  compoundsWith: string;
  businessImpact: string;
}

const DISCIPLINES: Discipline[] = [
  {
    id: "strategy",
    stepNumber: "01",
    name: "Digital Strategy",
    role: "The North Star",
    tagline: "Commercial intent mapping, audience diagnostics, and growth roadmaps.",
    icon: Compass,
    inputsFrom: "Business model & unit economics",
    compoundsWith: "Performance Marketing & Creative",
    businessImpact: "Ensures every marketing dollar has a documented commercial objective.",
  },
  {
    id: "performance",
    stepNumber: "02",
    name: "Performance Marketing",
    role: "The Traffic Engine",
    tagline: "Precision multi-channel acquisition across Google Ads, Meta Ads, and Organic Search.",
    icon: TrendingUp,
    inputsFrom: "Strategic commercial intent mapping",
    compoundsWith: "High-Converting Web Experiences",
    businessImpact: "Attracts high-intent buyers with predictable unit economics.",
  },
  {
    id: "creative",
    stepNumber: "03",
    name: "Creative & Content",
    role: "The Persuasion Layer",
    tagline: "Authoritative editorial content, distinctive brand identity, and video assets.",
    icon: Sparkles,
    inputsFrom: "Audience psychographics & intent data",
    compoundsWith: "Ad Creative & Landing Page Messaging",
    businessImpact: "Differentiates your brand from competitors and drives decisive buyer action.",
  },
  {
    id: "web",
    stepNumber: "04",
    name: "Web Experiences",
    role: "The Conversion Machine",
    tagline: "High-performance Next.js websites engineered for sub-second speed and craft.",
    icon: Monitor,
    inputsFrom: "Creative storytelling & technical SEO",
    compoundsWith: "Lead Capture & Tracking Telemetry",
    businessImpact: "Turns casual traffic into qualified inquiries without layout shifts or delay.",
  },
  {
    id: "automation",
    stepNumber: "05",
    name: "Marketing Automation",
    role: "The Compounder",
    tagline: "CRM workflows, email and WhatsApp sequences that nurture leads 24/7.",
    icon: Cpu,
    inputsFrom: "Web conversions & inbound lead forms",
    compoundsWith: "Ongoing Customer Lifetime Value",
    businessImpact: "Prevents pipeline leakage and accelerates lead-to-opportunity velocity.",
  },
];

const ICON_MAP: Record<string, React.ElementType> = {
  compass: Compass,
  "trending-up": TrendingUp,
  sparkles: Sparkles,
  monitor: Monitor,
  cpu: Cpu,
};

export const AboutWhoWeAre: React.FC<AboutWhoWeAreProps> = ({ section }) => {
  const disciplines: Discipline[] = React.useMemo(() => {
    if (!section?.items || section.items.length === 0) {
      return DISCIPLINES;
    }
    return section.items.map((item, idx) => {
      const fallback = DISCIPLINES[idx] ?? DISCIPLINES[0];
      return {
        id: item.id || fallback.id || `discipline-${idx}`,
        stepNumber: item.stepLabel?.trim() || String(idx + 1).padStart(2, "0"),
        name: item.title || fallback.name,
        role: item.role?.trim() || item.tag?.trim() || fallback.role,
        tagline: item.description || fallback.tagline,
        icon:
          (item.iconKey && ICON_MAP[item.iconKey]) ||
          fallback.icon ||
          Compass,
        inputsFrom: item.inputsFrom?.trim() || fallback.inputsFrom,
        compoundsWith: item.compoundsWith?.trim() || fallback.compoundsWith,
        businessImpact: item.businessImpact?.trim() || fallback.businessImpact,
      };
    });
  }, [section]);

  const [selectedDisciplineId, setSelectedDisciplineId] = React.useState<string>(
    disciplines[0]?.id ?? "strategy"
  );
  const selectedDiscipline =
    disciplines.find((d) => d.id === selectedDisciplineId) || disciplines[0];

  const eyebrow =
    section?.eyebrow?.trim() || "WHO WE ARE // CONNECTED GROWTH ARCHITECTURE";
  const sectionTag = section?.sectionTag?.trim() || "02 / THE APPROACH";
  const customTitle = section?.sectionTitle?.trim();
  const description =
    section?.sectionDescription?.trim() ||
    "In most businesses, marketing disciplines are fractured across separate freelancers and agencies. We unify them into an integrated engine where each capability accelerates the others.";

  return (
    <section
      id="who-we-are"
      aria-labelledby="who-we-are-heading"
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
                id="who-we-are-heading"
                className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-primary-text leading-[1.06]"
              >
                {!customTitle ||
                customTitle ===
                  "MORE THAN MARKETING. A connected approach to growth." ? (
                  <>
                    MORE THAN MARKETING.{" "}
                    <span className="font-editorial italic font-normal text-cyan block sm:inline">
                      A connected approach
                    </span>{" "}
                    to growth.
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

        {/* Non-Standard Connected Synthesis Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive 5-Discipline Sequence (5 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            <ScrollReveal direction="up" duration={700} delay={150}>
              <span className="font-mono text-xs uppercase tracking-widest text-secondary-text block mb-3">
                Select a discipline to view synergies:
              </span>
              <div className="space-y-2.5">
                {disciplines.map((discipline) => {
                  const isSelected = discipline.id === selectedDiscipline.id;
                  const Icon = discipline.icon;

                  return (
                    <button
                      key={discipline.id}
                      type="button"
                      onClick={() => setSelectedDisciplineId(discipline.id)}
                      className={cn(
                        "w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 group",
                        isSelected
                          ? "bg-cyan/[0.08] border-cyan/50 shadow-[0_0_20px_rgba(12,192,253,0.14)]"
                          : "bg-surface/40 border-white/[0.05] hover:bg-white/[0.04] hover:border-white/[0.12]"
                      )}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold transition-colors",
                            isSelected
                              ? "bg-cyan text-canvas shadow-[0_0_12px_rgba(12,192,253,0.4)]"
                              : "bg-white/[0.06] text-secondary-text group-hover:text-primary-text"
                          )}
                        >
                          {discipline.stepNumber}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "font-display text-sm sm:text-base font-bold transition-colors",
                                isSelected ? "text-cyan" : "text-primary-text group-hover:text-cyan"
                              )}
                            >
                              {discipline.name}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-tertiary-text block">
                            {discipline.role}
                          </span>
                        </div>
                      </div>

                      <div
                        className={cn(
                          "w-7 h-7 rounded-md flex items-center justify-center border transition-all",
                          isSelected
                            ? "border-cyan/40 bg-cyan/10 text-cyan"
                            : "border-transparent text-secondary-text/50 group-hover:text-secondary-text"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Dynamic Compound Synergy Showcase (7 Cols) */}
          <div className="lg:col-span-7">
            <ScrollReveal direction="up" duration={750} delay={250}>
              <LiquidGlassPanel
                variant="premium"
                glow={true}
                intensity="medium"
                className="p-6 sm:p-10 space-y-8 rounded-2xl sm:rounded-3xl border border-white/[0.12] bg-[#0A0D12]/95"
              >
                {/* Active Discipline Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-mono text-xs text-cyan">
                      <span>STEP {selectedDiscipline.stepNumber} • DISCIPLINE SPECIFICATION</span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary-text">
                      {selectedDiscipline.name}
                    </h3>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-cyan/10 border border-cyan/30 text-cyan text-xs font-mono font-semibold">
                    {selectedDiscipline.role}
                  </span>
                </div>

                {/* Primary Function */}
                <div className="space-y-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-secondary-text block">
                    Strategic Function
                  </span>
                  <p className="font-body text-base sm:text-lg text-primary-text/90 leading-relaxed">
                    {selectedDiscipline.tagline}
                  </p>
                </div>

                {/* Connected Data Conduits (Inputs & Synergy Flow) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-surface/60 border border-white/[0.06] space-y-1.5">
                    <span className="font-mono text-[10px] text-tertiary-text uppercase tracking-widest block">
                      UPSTREAM INPUT
                    </span>
                    <span className="font-mono text-xs sm:text-sm text-cyan font-semibold block">
                      {selectedDiscipline.inputsFrom}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-surface/60 border border-white/[0.06] space-y-1.5">
                    <span className="font-mono text-[10px] text-tertiary-text uppercase tracking-widest block">
                      COMPOUNDING SYNERGY
                    </span>
                    <span className="font-mono text-xs sm:text-sm text-primary-text font-semibold block">
                      {selectedDiscipline.compoundsWith}
                    </span>
                  </div>
                </div>

                {/* Measurable Business Outcome */}
                <div className="p-5 rounded-xl border border-cyan/25 bg-gradient-to-r from-cyan/[0.08] via-transparent to-[#3B0A6B]/[0.1] space-y-2">
                  <div className="flex items-center gap-2 font-mono text-xs text-cyan">
                    <CheckCircle2 className="w-4 h-4 text-cyan shrink-0" />
                    <span className="font-bold uppercase tracking-wider">Documented Business Outcome</span>
                  </div>
                  <p className="font-body text-sm sm:text-base text-secondary-text leading-relaxed pl-6">
                    {selectedDiscipline.businessImpact}
                  </p>
                </div>

                {/* Bottom Principle Note */}
                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-secondary-text">
                  <span>Zero Silos · Zero Finger-Pointing</span>
                  <span className="text-cyan font-semibold">1 Integrated Team</span>
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
