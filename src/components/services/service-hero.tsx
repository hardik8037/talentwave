import * as React from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, TrendingUp, ShieldCheck } from "lucide-react";
import { ServiceItemData } from "@/data/services";
import { LiquidGlassPanel, LiquidGlassBadge } from "@/components/ui/liquid-glass";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const ServiceHero: React.FC<{ service: ServiceItemData }> = ({ service }) => {
  return (
    <section
      aria-labelledby="service-hero-heading"
      className="relative w-full min-h-[100dvh] flex flex-col justify-center bg-[#08090B] pt-28 sm:pt-36 pb-12 sm:pb-16 overflow-hidden border-b border-border-subtle/40"
    >
      {/* Background Ambience: Subtle Radial Glow matching service visual identity */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[550px] pointer-events-none -z-10 opacity-70"
        style={{
          background: `radial-gradient(ellipse 65% 55% at 50% 50%, ${service.visualIdentity.ambientGlow} 0%, rgba(6,68,95,0.06) 50%, transparent 80%)`,
        }}
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10">
        {/* Breadcrumb Trail */}
        <ScrollReveal direction="down" duration={500} distance={12}>
          <nav aria-label="Breadcrumb" className="mb-5 sm:mb-6">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-xs text-secondary-text">
              <li>
                <Link href="/" className="hover:text-cyan transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
              </li>
              <li>
                <Link href="/services" className="hover:text-cyan transition-colors">
                  Services
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
              </li>
              <li className="text-cyan font-medium" aria-current="page">
                {service.title}
              </li>
            </ol>
          </nav>
        </ScrollReveal>

        {/* Hero Grid: 12-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
          {/* Left Column: Monumental Editorial Narrative (7 Cols) */}
          <div className="lg:col-span-7">
            <ScrollReveal direction="up" duration={700} delay={100} className="space-y-4 sm:space-y-6">
              {/* Category Eyebrow Badge */}
              <div className="flex items-center gap-3">
                <LiquidGlassBadge variant="cyan" size="sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
                  <span>
                    {`CATEGORY ${service.categoryNumber} // ${service.category.toUpperCase()}`}
                  </span>
                </LiquidGlassBadge>
              </div>

              {/* Monumental Headline */}
              <h1
                id="service-hero-heading"
                className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-primary-text leading-[1.02]"
              >
                {service.title}
              </h1>

              {/* Positioning Statement */}
              <p className="font-editorial text-2xl sm:text-3xl md:text-4xl text-cyan/90 font-normal leading-snug">
                &ldquo;{service.positioningStatement}&rdquo;
              </p>

              {/* Supporting Copy */}
              <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
                {service.heroSupportingCopy}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 sm:pt-6">
                <Link href="/contact" className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto px-8"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Discuss Your Project
                  </Button>
                </Link>

                <a href="#approach" className="w-full sm:w-auto">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto px-8"
                  >
                    Explore Our Approach
                  </Button>
                </a>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Liquid Glass Architecture Panel (5 Cols) */}
          <div className="lg:col-span-5 lg:pt-4">
            <ScrollReveal direction="up" duration={750} delay={200}>
              <LiquidGlassPanel
                variant="default"
                glow={true}
                intensity="medium"
                className="p-8 sm:p-10 space-y-8"
              >
                {/* Card Header */}
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
                  <div className="space-y-1">
                    <span className="font-mono text-xs text-cyan uppercase tracking-widest block">
                      CAPABILITY ARCHITECTURE
                    </span>
                    <span className="font-display text-lg sm:text-xl font-bold text-primary-text">
                      {service.shortTitle} Engine
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-xl border border-cyan/30 bg-[#08090B]/60 flex items-center justify-center text-cyan shadow-[0_0_16px_rgba(12,192,253,0.2)]">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>

                {/* Verified Capabilities Checklist */}
                <div className="space-y-3.5">
                  <span className="font-mono text-xs text-secondary-text uppercase tracking-wider block">
                    Core Framework Focus
                  </span>
                  <ul className="space-y-2.5">
                    {service.heroCapabilities.map((capability, idx) => (
                      <li
                        key={capability}
                        className="flex items-center gap-3 p-2.5 rounded-lg bg-surface/40 border border-white/[0.04] text-xs font-mono text-primary-text"
                      >
                        <span className="w-5 h-5 rounded-md bg-cyan/10 border border-cyan/20 flex items-center justify-center text-cyan text-[10px] shrink-0 font-bold">
                          0{idx + 1}
                        </span>
                        <span>{capability}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quality Guarantee Footnote */}
                <div className="pt-4 border-t border-white/[0.08] flex items-center gap-3 text-xs text-tertiary-text font-mono">
                  <ShieldCheck className="w-4 h-4 text-cyan shrink-0" />
                  <span>Transparent Attribution · 100% Client Asset Ownership</span>
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
