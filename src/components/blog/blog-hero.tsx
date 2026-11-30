"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Sparkles, BookOpen, Clock, Shield } from "lucide-react";
import { LiquidGlassBadge } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const BlogHero: React.FC = () => {
  return (
    <section
      aria-labelledby="blog-hero-heading"
      className="relative w-full bg-[#08090B] pt-28 sm:pt-36 pb-12 sm:pb-16 overflow-hidden border-b border-border-subtle/40"
    >
      {/* Background Ambience: Subtle Radial Glow in Electric Cyan & Violet */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[550px] pointer-events-none -z-10 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(12,192,253,0.12) 0%, rgba(59,10,107,0.06) 50%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10">
        {/* Breadcrumb Trail */}
        <ScrollReveal direction="down" duration={500} distance={12}>
          <nav aria-label="Breadcrumb" className="mb-6 sm:mb-8">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-xs text-secondary-text">
              <li>
                <Link href="/" className="hover:text-cyan transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
              </li>
              <li className="text-cyan font-medium" aria-current="page">
                Blog
              </li>
            </ol>
          </nav>
        </ScrollReveal>

        {/* Hero Narrative: Architectural Editorial Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          {/* Left Column: Monumental Headline (8 Cols) */}
          <div className="lg:col-span-8">
            <ScrollReveal direction="up" duration={700} delay={100} className="space-y-4 sm:space-y-6">
              {/* Eyebrow Badge */}
              <div className="flex items-center gap-3">
                <LiquidGlassBadge variant="cyan" size="sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
                  <span>INSIGHTS & JOURNAL // TALENTWAVE DIGITAL</span>
                </LiquidGlassBadge>
              </div>

              {/* Monumental Headline */}
              <h1
                id="blog-hero-heading"
                className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-bold tracking-tight text-primary-text leading-[1.03]"
              >
                IDEAS THAT MOVE{" "}
                <span className="font-editorial italic font-normal text-cyan">
                  brands
                </span>{" "}
                FORWARD.
              </h1>

              {/* Supporting Narrative */}
              <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
                Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth.
              </p>
            </ScrollReveal>
          </div>

          {/* Right Column: Editorial Standards Telemetry (4 Cols) */}
          <div className="lg:col-span-4 lg:pb-2">
            <ScrollReveal direction="up" duration={750} delay={200}>
              <div className="p-5 rounded-2xl bg-surface/40 border border-white/[0.06] backdrop-blur-md space-y-3 font-mono text-xs text-secondary-text">
                <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                  <span className="text-[11px] text-cyan uppercase tracking-wider font-semibold">
                    Editorial Standards
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-cyan" />
                </div>
                <div className="flex items-center gap-2.5 text-primary-text">
                  <BookOpen className="w-3.5 h-3.5 text-cyan shrink-0" />
                  <span>Substantive Technical Guides</span>
                </div>
                <div className="flex items-center gap-2.5 text-primary-text">
                  <Clock className="w-3.5 h-3.5 text-cyan shrink-0" />
                  <span>Bi-Weekly Practical Dispatches</span>
                </div>
                <div className="flex items-center gap-2.5 text-primary-text">
                  <Shield className="w-3.5 h-3.5 text-cyan shrink-0" />
                  <span>Zero Sponsored Content or Fluff</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};

