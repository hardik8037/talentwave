import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ServiceItemData } from "@/data/services";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const RelatedServices: React.FC<{ service: ServiceItemData }> = ({ service }) => {
  const { relatedServices } = service;

  if (!relatedServices || relatedServices.length === 0) return null;

  return (
    <section
      id="related-services"
      aria-labelledby="related-heading"
      className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        {/* Section Header */}
        <ScrollReveal direction="up" duration={500}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                CONNECTED CAPABILITIES
              </span>
            </div>

            <Link
              href="/services"
              className="font-mono text-xs text-secondary-text hover:text-cyan transition-colors"
            >
              All 11 Services →
            </Link>
          </div>
        </ScrollReveal>

        {/* Narrative Intro */}
        <ScrollReveal direction="up" duration={600} delay={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
            <div className="lg:col-span-8 space-y-3">
              <h2
                id="related-heading"
                className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
              >
                Complementary growth services.
              </h2>
            </div>
            <div className="lg:col-span-4 flex items-end">
              <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                These services integrate seamlessly with {service.title} to create compounding business results.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Related Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {relatedServices.map((rel, idx) => (
            <ScrollReveal
              key={rel.slug}
              direction="up"
              duration={650}
              delay={idx * 100}
              className="h-full"
            >
              <Link href={`/services/${rel.slug}`} className="block group h-full">
                <LiquidGlassPanel
                  variant="interactive"
                  className="p-6 sm:p-7 h-full flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-cyan uppercase tracking-wider">
                        {rel.category}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-tertiary-text group-hover:text-cyan group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text group-hover:text-cyan transition-colors leading-snug">
                      {rel.title}
                    </h3>

                    <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                      {rel.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.06] font-mono text-xs text-cyan flex items-center gap-1 group-hover:underline">
                    <span>Explore Service</span>
                    <span>→</span>
                  </div>
                </LiquidGlassPanel>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

