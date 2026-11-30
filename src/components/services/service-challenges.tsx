import * as React from "react";
import { AlertCircle } from "lucide-react";
import { ServiceItemData } from "@/data/services";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const ServiceChallenges: React.FC<{ service: ServiceItemData }> = ({ service }) => {
  const { businessChallenges } = service;

  return (
    <section
      id="challenges"
      aria-labelledby="challenges-heading"
      className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        {/* Section Header */}
        <ScrollReveal direction="up" duration={500}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                {businessChallenges.eyebrow}
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              02 / THE CHALLENGE
            </span>
          </div>
        </ScrollReveal>

        {/* Narrative Intro */}
        <ScrollReveal direction="up" duration={600} delay={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
            <div className="lg:col-span-8 space-y-3">
              <h2
                id="challenges-heading"
                className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
              >
                {businessChallenges.heading}
              </h2>
            </div>
            <div className="lg:col-span-4 flex items-end">
              <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                {businessChallenges.description}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Challenges Grid: Fluid Responsive Liquid Glass Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {businessChallenges.challenges.map((challenge, idx) => (
            <ScrollReveal
              key={challenge.title}
              direction="up"
              duration={650}
              delay={idx * 80}
              className="h-full"
            >
              <LiquidGlassPanel
                variant="default"
                className="p-6 sm:p-7 flex flex-col justify-between space-y-5 h-full"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-cyan font-bold">
                      {`0${idx + 1} // PAIN POINT`}
                    </span>
                    <AlertCircle className="w-4 h-4 text-secondary-text" />
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                    {challenge.title}
                  </h3>
                  <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                    {challenge.description}
                  </p>
                </div>

                {/* Symptom Callout */}
                <div className="pt-4 border-t border-white/[0.06] space-y-1.5">
                  <span className="font-mono text-xs text-tertiary-text uppercase tracking-wider block">
                    Observable Symptom:
                  </span>
                  <p className="font-body text-xs sm:text-sm text-cyan/90 font-medium leading-relaxed">
                    {challenge.symptom}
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
