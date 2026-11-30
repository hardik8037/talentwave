import * as React from "react";
import { CheckCircle2, Zap } from "lucide-react";
import { ServiceItemData } from "@/data/services";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const ServiceSolution: React.FC<{ service: ServiceItemData }> = ({ service }) => {
  const { solution } = service;

  return (
    <section
      id="solution"
      aria-labelledby="solution-heading"
      className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        {/* Section Header */}
        <ScrollReveal direction="up" duration={500}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                {solution.eyebrow}
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              03 / CAPABILITY ARCHITECTURE
            </span>
          </div>
        </ScrollReveal>

        {/* Narrative Intro */}
        <ScrollReveal direction="up" duration={600} delay={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
            <div className="lg:col-span-8 space-y-3">
              <h2
                id="solution-heading"
                className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
              >
                {solution.heading}
              </h2>
            </div>
            <div className="lg:col-span-4 flex items-end">
              <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                {solution.description}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Interactive Capability Grid (2x2 on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {solution.capabilities.map((cap, idx) => (
            <ScrollReveal
              key={cap.title}
              direction="up"
              duration={650}
              delay={idx * 100}
              className="h-full"
            >
              <LiquidGlassPanel
                variant="interactive"
                className="p-6 sm:p-8 space-y-5 flex flex-col justify-between h-full"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-cyan font-semibold tracking-wider">
                      MODULE 0{idx + 1}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-cyan/10 border border-cyan/20 flex items-center justify-center text-cyan">
                      <Zap className="w-4 h-4" />
                    </div>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                    {cap.title}
                  </h3>

                  <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                    {cap.description}
                  </p>
                </div>

                {/* Capability Tags */}
                <div className="pt-6 border-t border-white/[0.08] flex flex-wrap gap-2">
                  {cap.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-white/[0.03] text-secondary-text border border-white/[0.08]"
                    >
                      <CheckCircle2 className="w-3 h-3 text-cyan shrink-0" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

