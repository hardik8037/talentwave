import * as React from "react";
import { ChevronDown } from "lucide-react";
import { ServiceItemData } from "@/data/services";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const ServiceFaq: React.FC<{ service: ServiceItemData }> = ({ service }) => {
  const { faqs } = service;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        {/* Section Header */}
        <ScrollReveal direction="up" duration={500}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                {faqs.eyebrow}
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              07 / QUESTIONS
            </span>
          </div>
        </ScrollReveal>

        {/* Narrative Intro */}
        <ScrollReveal direction="up" duration={600} delay={100}>
          <div className="max-w-3xl mb-6 sm:mb-8 space-y-3">
            <h2
              id="faq-heading"
              className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
            >
              {faqs.heading}
            </h2>
            <p className="font-body text-secondary-text text-base sm:text-lg">
              Straightforward explanations of our deliverables, engagement models, and campaign requirements.
            </p>
          </div>
        </ScrollReveal>

        {/* FAQ Accordion List following Modern Web Guidance (Semantic details & summary) */}
        <div className="max-w-4xl space-y-3">
          {faqs.items.map((item, idx) => (
            <ScrollReveal
              key={item.question}
              direction="up"
              duration={600}
              delay={idx * 70}
            >
              <LiquidGlassPanel
                variant="default"
                className="p-0 overflow-hidden"
              >
                <details
                  className="liquid-accordion group w-full"
                  name={`faq-${service.slug}`}
                >
                  <summary className="flex items-center justify-between gap-4 p-6 sm:p-8 cursor-pointer list-none select-none hover:bg-surface/40 transition-colors">
                    <span className="font-display text-lg sm:text-xl font-bold text-primary-text group-hover:text-cyan transition-colors text-left leading-snug">
                      {item.question}
                    </span>
                    <div className="w-8 h-8 rounded-full border border-white/10 bg-[#08090B]/60 flex items-center justify-center shrink-0 text-secondary-text group-hover:text-cyan group-hover:border-cyan/30 transition-all">
                      <ChevronDown className="w-4 h-4 transition-transform duration-200 group-open:rotate-180 group-open:text-cyan" />
                    </div>
                  </summary>

                  <div className="px-6 pb-6 sm:px-8 sm:pb-8 pt-2">
                    <p className="font-body text-secondary-text text-sm sm:text-[15px] leading-relaxed border-t border-white/[0.06] pt-4">
                      {item.answer}
                    </p>
                  </div>
                </details>
              </LiquidGlassPanel>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
