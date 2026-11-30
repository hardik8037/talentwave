import * as React from "react";
import { Package, Check } from "lucide-react";
import { ServiceItemData } from "@/data/services";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const ServiceDeliverables: React.FC<{ service: ServiceItemData }> = ({ service }) => {
  const { deliverables } = service;

  return (
    <section
      id="deliverables"
      aria-labelledby="deliverables-heading"
      className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        {/* Section Header */}
        <ScrollReveal direction="up" duration={500}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                {deliverables.eyebrow}
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              04 / VERIFIABLE ASSETS
            </span>
          </div>
        </ScrollReveal>

        {/* Narrative Intro */}
        <ScrollReveal direction="up" duration={600} delay={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
            <div className="lg:col-span-8 space-y-3">
              <h2
                id="deliverables-heading"
                className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
              >
                {deliverables.heading}
              </h2>
            </div>
            <div className="lg:col-span-4 flex items-end">
              <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                {deliverables.description}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Deliverables Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {deliverables.items.map((item, idx) => (
            <ScrollReveal
              key={item.title}
              direction="up"
              duration={650}
              delay={idx * 100}
              className="h-full"
            >
              <LiquidGlassPanel
                variant="default"
                className="p-6 sm:p-8 space-y-5 flex flex-col justify-between h-full"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-cyan bg-cyan/10 border border-cyan/20 uppercase tracking-wider">
                      <Package className="w-3 h-3" />
                      <span>{item.category}</span>
                    </div>
                    <span className="font-mono text-xs text-tertiary-text">
                      DELIVERABLE 0{idx + 1}
                    </span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                    {item.title}
                  </h3>

                  <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Scope Checklist & Format */}
                <div className="space-y-4 pt-6 border-t border-white/[0.08]">
                  <ul className="space-y-2.5">
                    {item.items.map((subItem) => (
                      <li
                        key={subItem}
                        className="flex items-start gap-2.5 text-xs sm:text-sm font-mono text-primary-text"
                      >
                        <Check className="w-3.5 h-3.5 text-cyan shrink-0 mt-0.5" />
                        <span>{subItem}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-3 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-tertiary-text">
                    <span>Standard Handover:</span>
                    <span className="text-secondary-text font-medium">{item.format}</span>
                  </div>
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

