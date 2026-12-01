import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getServicesCatalogFromSource } from "@/lib/cms";
import { LiquidGlassPanel, LiquidGlassBadge } from "@/components/ui/liquid-glass";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const metadata: Metadata = {
  title: "Integrated Marketing & Digital Services — Talentwave Digital",
  description:
    "Explore our 11 approved digital marketing and engineering practices spanning Growth & Performance, Creative & Engineering, and Automation & Lifecycle.",
  alternates: {
    canonical: "https://talentwavedigital.com/services",
  },
  openGraph: {
    title: "Integrated Marketing & Digital Services — Talentwave Digital",
    description:
      "Data-driven performance marketing, high-craft web engineering, and autonomous workflow systems engineered to grow ambitious businesses.",
    url: "https://talentwavedigital.com/services",
  },
};

export default async function ServicesIndexPage() {
  const { services, serviceCategories } = await getServicesCatalogFromSource();
  const serviceBySlug = new Map(services.map((svc) => [svc.slug, svc]));

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white pt-32 sm:pt-36 pb-12 sm:pb-16">
      {/* Background Ambience */}
      <div
        className="absolute top-16 left-1/2 -translate-x-1/2 w-[850px] h-[450px] pointer-events-none -z-10 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(12,192,253,0.14) 0%, rgba(8,126,170,0.06) 45%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      <div className="container-fluid">
        {/* Page Header */}
        <ScrollReveal direction="up" duration={700}>
          <div className="max-w-4xl space-y-4 mb-10 sm:mb-14">
            <LiquidGlassBadge variant="cyan" size="sm">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
              <span>{`FULL CAPABILITY PORTFOLIO // ${services.length} SERVICES`}</span>
            </LiquidGlassBadge>

            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-primary-text leading-[1.02]">
              Connected services built to{" "}
              <span className="font-editorial italic font-normal text-cyan">
                grow brands
              </span>
              .
            </h1>

            <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
              We architect integrated growth solutions across strategy, high-craft creative, and autonomous systems. Explore our {services.length} specialized service practices below.
            </p>
          </div>
        </ScrollReveal>

        {/* 3 Categories Section */}
        <div className="space-y-12 sm:space-y-16">
          {serviceCategories.map((category, catIdx) => (
            <div key={category.category} className="space-y-6 sm:space-y-8">
              {/* Category Header Bar */}
              <ScrollReveal direction="up" duration={500}>
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/50">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-cyan/10 border border-cyan/30 flex items-center justify-center font-mono text-xs text-cyan font-bold">
                      0{catIdx + 1}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-primary-text">
                      {category.category}
                    </h2>
                  </div>

                  <span className="font-mono text-xs text-tertiary-text uppercase tracking-widest">
                    {category.items.length} Specialized Practices
                  </span>
                </div>
              </ScrollReveal>

              {/* Service Cards Grid for Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                {category.items.map((item, cardIdx) => {
                  const slug = item.href.replace("/services/", "");
                  const serviceDetail = serviceBySlug.get(slug);

                  return (
                    <ScrollReveal
                      key={item.href}
                      direction="up"
                      duration={600}
                      delay={cardIdx * 80}
                      className="h-full"
                    >
                      <Link href={item.href} className="block group h-full">
                        <LiquidGlassPanel
                          variant="interactive"
                          className="p-6 sm:p-7 h-full flex flex-col justify-between space-y-5"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs text-cyan font-semibold uppercase tracking-wider">
                                Practice 0{catIdx + 1}
                              </span>
                              <ArrowUpRight className="w-4 h-4 text-tertiary-text group-hover:text-cyan group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                            </div>

                            <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text group-hover:text-cyan transition-colors leading-snug">
                              {item.title}
                            </h3>

                            <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          {serviceDetail && (
                            <div className="pt-4 border-t border-white/[0.06] space-y-2">
                              <span className="font-mono text-xs text-tertiary-text uppercase tracking-wider block">
                                Key Focus:
                              </span>
                              <span className="font-mono text-xs text-cyan block truncate font-medium">
                                {serviceDetail.heroCapabilities[0]}
                              </span>
                            </div>
                          )}
                        </LiquidGlassPanel>
                      </Link>
                    </ScrollReveal>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Global CTA Banner at Bottom */}
        <div className="mt-14 sm:mt-18">
          <ScrollReveal direction="up" duration={700}>
            <LiquidGlassPanel
              variant="default"
              glow={true}
              intensity="medium"
              className="p-8 sm:p-12 text-center space-y-5 rounded-2xl sm:rounded-3xl"
            >
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-primary-text">
                Not sure which services you need?
              </h2>
              <p className="font-body text-secondary-text text-base sm:text-lg max-w-xl mx-auto">
                Tell us your current business objectives and bottlenecks. We will recommend the right combination of services.
              </p>
              <div className="pt-4 flex justify-center">
                <Link href="/contact">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Discuss Your Project
                  </Button>
                </Link>
              </div>
            </LiquidGlassPanel>
          </ScrollReveal>
        </div>
      </div>
    </main>
  );
}
