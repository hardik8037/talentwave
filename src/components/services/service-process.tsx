import * as React from "react";
import { ServiceItemData } from "@/data/services";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const ServiceProcess: React.FC<{ service: ServiceItemData }> = ({ service }) => {
  const { approach } = service;

  return (
    <section
      id="approach"
      aria-labelledby="approach-heading"
      className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        {/* Section Header */}
        <ScrollReveal direction="up" duration={500}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                {approach.eyebrow}
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              05 / METHODOLOGY
            </span>
          </div>
        </ScrollReveal>

        {/* Narrative Intro */}
        <ScrollReveal direction="up" duration={600} delay={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
            <div className="lg:col-span-8 space-y-3">
              <h2
                id="approach-heading"
                className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
              >
                {approach.heading}
              </h2>
            </div>
            <div className="lg:col-span-4 flex items-end">
              <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                {approach.description}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Connected Process Sequence: 4-Stage Connected Step Architecture */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 relative">
          {approach.steps.map((step, idx) => (
            <ScrollReveal
              key={step.step}
              direction="up"
              duration={650}
              delay={idx * 90}
              className="h-full"
            >
              <LiquidGlassPanel
                variant="default"
                className="p-6 sm:p-7 flex flex-col justify-between space-y-5 relative group h-full"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-full bg-cyan/10 border border-cyan/30 flex items-center justify-center font-mono text-xs text-cyan font-bold">
                      {step.step}
                    </span>
                    <span className="font-mono text-xs text-tertiary-text uppercase tracking-widest">
                      STAGE {step.step}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="font-mono text-xs text-cyan tracking-wider uppercase block font-semibold">
                      {step.tagline}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                      {step.title}
                    </h3>
                  </div>

                  <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Tangible Outcome */}
                <div className="pt-4 border-t border-white/[0.08] space-y-1">
                  <span className="font-mono text-xs text-tertiary-text uppercase tracking-wider block">
                    Stage Milestone:
                  </span>
                  <p className="font-body text-xs sm:text-sm text-primary-text font-medium">
                    {step.outcome}
                  </p>
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
