"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WorldCanvasWrapper } from "@/components/hero/world-canvas-wrapper";
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Zap,
  Target,
  TrendingUp,
} from "lucide-react";

export default function HeroConceptsPage() {
  const [scrollProgress, setScrollProgress] = React.useState(0);
  const scrollProgressRef = React.useRef(0);
  const scrollTrackRef = React.useRef<HTMLDivElement>(null);

  // Smooth natural scroll progression listener with requestAnimationFrame throttle
  React.useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (scrollTrackRef.current) {
            const el = scrollTrackRef.current;
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const trackOffset = el.offsetTop;
            const trackHeight = el.offsetHeight;
            const totalScrollable = trackHeight - window.innerHeight;
            if (totalScrollable > 0) {
              const currentScroll = scrollTop - trackOffset;
              const progress = Math.min(Math.max(currentScroll / totalScrollable, 0), 1);
              scrollProgressRef.current = progress;
              setScrollProgress(progress);
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // 5 SCROLL STAGES:
  // Stage 1: Closed Sculpture (0.00 - 0.12)
  // Stage 1 typography: full opacity at 0, drifts apart and fades out as smoke blast erupts (0.04 - 0.25)
  const heroOpacity = Math.max(0, Math.min(1, (0.24 - scrollProgress) / 0.16));
  const heroTranslateX = scrollProgress * 110;

  // Stage 3 Editorial Manifesto: fades in from 0.22 and stays 100% visible across the blast (0.30 - 0.76)
  const manifestoOpacity =
    scrollProgress >= 0.22 && scrollProgress <= 0.82
      ? Math.min(1, (scrollProgress - 0.22) / 0.10) * Math.min(1, (0.82 - scrollProgress) / 0.08)
      : 0;
  const isManifestoVisible = manifestoOpacity > 0.01;

  // Past hero: fade out fixed canvas before footer
  const isPastHero = scrollProgress >= 0.99;

  return (
    <div className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">

      {/* ─── 400vh NATURAL SCROLL TRACK FOR SCULPTURE & BLAST ──────────────────── */}
      <div ref={scrollTrackRef} className="relative h-[400vh]">

        {/* ─── FIXED VIEWPORT CONTAINER (STAYS FIXED THROUGHOUT 400vh TRACK) ── */}
        <div
          className={`fixed inset-0 w-full h-full overflow-hidden transition-opacity duration-300 ${
            isPastHero ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
          style={{ zIndex: 10 }}
        >
          {/* Full-bleed 3D Canvas Background */}
          <div className="absolute inset-0 w-full h-full pointer-events-auto">
            <WorldCanvasWrapper
              scrollProgress={scrollProgress}
              scrollProgressRef={scrollProgressRef}
            />
          </div>

          {/* Subtle cinematic vignette */}
          <div
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_45%,#08090B_100%)] opacity-70"
            aria-hidden="true"
          />

          {/* ─── MINIMAL REFERENCE EDITORIAL DOM OVERLAY ─────────────────────── */}
          <div className="relative z-20 h-full w-full flex flex-col justify-between pt-20 sm:pt-24 md:pt-28 pb-6 sm:pb-8 px-5 sm:px-10 lg:px-20 pointer-events-none">

            {/* Top Micro-Utilities (Studio Tag) */}
            <div className="flex items-center justify-between gap-4 pointer-events-auto">
              <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-secondary-text hidden sm:inline drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                TALENTWAVE DIGITAL · RADIAL 3D BLAST
              </span>
            </div>

            {/* ─── STAGE 1: MASSIVE EDITORIAL TYPOGRAPHY (0% - 35% SCROLL) ─────── */}
            <div
              className="absolute inset-x-5 sm:inset-x-10 lg:inset-x-16 top-1/2 -translate-y-1/2 transition-opacity duration-300 pointer-events-none select-none"
              style={{
                opacity: heroOpacity,
                pointerEvents: heroOpacity > 0.1 ? "auto" : "none",
              }}
            >
              {/* Desktop / Tablet: Flanking Left & Right Row */}
              <div className="hidden md:flex items-center justify-between">
                {/* Left Column: "DIFFERENT" */}
                <div
                  className="w-[38%] text-left transition-transform duration-300"
                  style={{ transform: `translateX(-${heroTranslateX}px)` }}
                >
                  <h1 className="font-editorial text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] leading-[0.88] tracking-tight text-primary-text drop-shadow-[0_8px_32px_rgba(8,9,11,0.95)]">
                    DIFFERENT
                  </h1>
                </div>

                {/* Central Corridor for 3D Sculpture */}
                <div className="w-[24%] h-24 pointer-events-none" aria-hidden="true" />

                {/* Right Column: "GROWTH" */}
                <div
                  className="w-[38%] text-right transition-transform duration-300 pt-6 sm:pt-12"
                  style={{ transform: `translateX(${heroTranslateX}px)` }}
                >
                  <h1 className="font-editorial text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] leading-[0.88] tracking-tight text-primary-text drop-shadow-[0_8px_32px_rgba(8,9,11,0.95)]">
                    GROWTH
                  </h1>
                </div>
              </div>

              {/* Mobile (< md): Staggered Top-Left and Bottom-Right */}
              <div className="flex flex-col md:hidden justify-between h-[52vh]">
                <div
                  className="text-left transition-transform duration-300"
                  style={{ transform: `translateX(-${heroTranslateX * 0.5}px)` }}
                >
                  <h1 className="font-editorial text-5xl sm:text-6xl leading-none tracking-tight text-primary-text drop-shadow-[0_4px_24px_rgba(8,9,11,0.95)]">
                    DIFFERENT
                  </h1>
                </div>
                <div
                  className="text-right transition-transform duration-300 pt-8"
                  style={{ transform: `translateX(${heroTranslateX * 0.5}px)` }}
                >
                  <h1 className="font-editorial text-5xl sm:text-6xl leading-none tracking-tight text-primary-text drop-shadow-[0_4px_24px_rgba(8,9,11,0.95)]">
                    GROWTH
                  </h1>
                </div>
              </div>
            </div>

            {/* ─── STAGE 3: CENTERED EDITORIAL MANIFESTO (EXACT REFERENCE 2 EXPERIENCE) ─────── */}
            {isManifestoVisible && (
              <div
                className="absolute inset-x-5 sm:inset-x-12 lg:inset-x-20 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-center transition-opacity duration-300 pointer-events-auto max-w-4xl mx-auto py-8 px-6"
                style={{ opacity: manifestoOpacity }}
              >
                {/* Manifesto Badge */}
                <div className="mb-4 sm:mb-6">
                  <Badge
                    variant="cyan"
                    size="sm"
                    className="font-mono text-[10px] sm:text-xs tracking-[0.25em] uppercase px-3.5 py-1 bg-[#08090B]/80 border-cyan/40 text-cyan backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.8)]"
                  >
                    AGENCY MANIFESTO
                  </Badge>
                </div>

                {/* Primary Manifesto Statement (Instrument Serif tracked caps matching Reference Image 2) */}
                <h2
                  className="font-editorial text-lg sm:text-2xl md:text-3xl lg:text-4xl xl:text-[2.75rem] text-[#E2E8F0] font-normal leading-[1.24] tracking-wide uppercase drop-shadow-[0_4px_30px_rgba(0,0,0,0.98)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
                  style={{ textShadow: "0 2px 14px rgba(0,0,0,0.98), 0 4px 28px rgba(0,0,0,0.95)" }}
                >
                  TALENTWAVE DIGITAL IS A CREATIVE STUDIO AT THE INTERSECTION OF STRATEGY AND TECHNOLOGY. WE DESIGN DIGITAL EXPERIENCES THAT GROW BUSINESSES, ACCELERATE VELOCITY, AND COMMAND ATTENTION.
                </h2>

                {/* Secondary Principle (Subtle editorial italic/regular body) */}
                <p
                  className="font-body text-xs sm:text-sm md:text-base text-[#CBD5E1] font-normal max-w-2xl mt-4 sm:mt-5 leading-relaxed drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                  style={{ textShadow: "0 2px 12px rgba(0,0,0,0.95)" }}
                >
                  Like the organic architecture of nature, our digital ecosystems balance artistic elegance with engineering precision to scale sustainable enterprise authority.
                </p>
              </div>
            )}

            {/* ─── CORNER EDITORIAL TELEMETRY (EXACT REFERENCE ALIGNMENT) ───────── */}
            <div className="relative z-20 flex flex-col justify-between h-full pointer-events-none">
              
              {/* Top Corners */}
              <div className="flex items-start justify-between">
                {/* Top Center Bracket Marker */}
                <div className="mx-auto font-mono text-xs text-tertiary-text tracking-widest hidden sm:block">
                  [ · ]
                </div>

                {/* Top Right Label */}
                <div className="text-right pointer-events-auto">
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-secondary-text drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                    BUILT FOR THE FUTURE
                  </span>
                </div>
              </div>

              {/* Bottom Corners */}
              <div className="flex items-end justify-between gap-4 sm:gap-6 pointer-events-auto pt-4 sm:pt-6 border-t border-border-subtle/30">
                
                {/* Bottom Left: Metric in Bloom or Brand Line in Opening */}
                <div className="space-y-2 sm:space-y-3">
                  {scrollProgress > 0.35 ? (
                    <div className="space-y-0.5 sm:space-y-1 animate-in fade-in duration-500">
                      <div className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text drop-shadow-[0_4px_16px_rgba(8,9,11,0.9)]">
                        + 78%
                      </div>
                      <div className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-cyan font-semibold">
                        REVENUE VELOCITY
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 sm:space-y-2">
                      <p className="font-display text-[11px] sm:text-xs uppercase tracking-widest text-secondary-text font-semibold leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                        WE TRANSCEND<br />CONVENTIONAL MARKETING
                      </p>
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs text-cyan hover:text-white transition-colors group cursor-pointer"
                      >
                        <span>START A PROJECT</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Bottom Center: Interactive Mode Badges (Matching Reference Icons) */}
                <div className="hidden md:flex items-center gap-2 font-mono text-xs">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border-subtle bg-surface/60 backdrop-blur-md text-secondary-text">
                    <Target className="w-3.5 h-3.5 text-cyan" />
                    <span>STRATEGY</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border-subtle bg-surface/60 backdrop-blur-md text-secondary-text">
                    <Zap className="w-3.5 h-3.5 text-[#087EAA]" />
                    <span>VELOCITY</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border-subtle bg-surface/60 backdrop-blur-md text-secondary-text">
                    <TrendingUp className="w-3.5 h-3.5 text-[#176B91]" />
                    <span>SCALE</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ─── FULL EDITORIAL CONTINUATION SECTIONS PAST THE 3D HERO ────────────── */}
      
      {/* 01. THE CONNECTED ECOSYSTEM: Overview */}
      <section className="relative z-30 py-28 border-t border-border-subtle/80 bg-surface/30">
        <div className="max-w-7xl mx-auto px-6 sm:px-12 lg:px-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="font-mono text-xs text-cyan font-bold uppercase tracking-widest">
                01 / THE CONNECTED ECOSYSTEM
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-text leading-tight">
                Architected for Compounding Scale.
              </h2>
              <p className="font-body text-secondary-text text-sm sm:text-base leading-relaxed">
                Talentwave Digital unites strategy, design systems, modern web engineering, and performance marketing into one unified digital world. Every capability reinforces the others, driving down acquisition costs while maximizing customer lifetime value.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="p-6 rounded-xl border border-border-subtle bg-surface/70 space-y-3">
                <div className="flex items-center gap-2 text-cyan font-mono text-xs font-semibold">
                  <Target className="w-4 h-4 text-cyan" />
                  <span>STRATEGY & DIRECTION</span>
                </div>
                <h3 className="font-display text-base font-bold text-primary-text">Enterprise Clarity</h3>
                <p className="font-body text-xs text-secondary-text leading-relaxed">
                  Market opportunity diagnostics, high-intent audience mapping, and unit economics modeled before execution begins.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-border-subtle bg-surface/70 space-y-3">
                <div className="flex items-center gap-2 text-[#087EAA] font-mono text-xs font-semibold">
                  <Layers className="w-4 h-4 text-[#087EAA]" />
                  <span>WEB & BRAND SYSTEMS</span>
                </div>
                <h3 className="font-display text-base font-bold text-primary-text">Next.js Infrastructure</h3>
                <p className="font-body text-xs text-secondary-text leading-relaxed">
                  Sub-second loading, modular design systems, and conversion-optimized architectures that establish instant brand authority.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-border-subtle bg-surface/70 space-y-3">
                <div className="flex items-center gap-2 text-[#176B91] font-mono text-xs font-semibold">
                  <Zap className="w-4 h-4 text-[#176B91]" />
                  <span>PERFORMANCE & ADS</span>
                </div>
                <h3 className="font-display text-base font-bold text-primary-text">Customer Acquisition</h3>
                <p className="font-body text-xs text-secondary-text leading-relaxed">
                  High-efficiency search and social acquisition capturing commercial intent and scaling qualified pipeline.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-border-subtle bg-surface/70 space-y-3">
                <div className="flex items-center gap-2 text-cyan font-mono text-xs font-semibold">
                  <TrendingUp className="w-4 h-4 text-cyan" />
                  <span>RETENTION & LIFECYCLE</span>
                </div>
                <h3 className="font-display text-base font-bold text-primary-text">Compounding Growth</h3>
                <p className="font-body text-xs text-secondary-text leading-relaxed">
                  Automated customer journeys and continuous CRO optimization turning first-touch visitors into loyal enterprise clients.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. CALL TO ACTION */}
      <section className="relative z-30 py-24 border-t border-border-subtle/80 bg-[#08090B] text-center">
        <div className="max-w-4xl mx-auto px-6 space-y-8">
          <span className="font-mono text-xs text-cyan uppercase tracking-[0.25em] font-bold">
            READY TO SCALE?
          </span>
          <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-primary-text">
            Build something extraordinary with Talentwave Digital.
          </h2>
          <p className="font-body text-secondary-text text-base sm:text-lg max-w-2xl mx-auto">
            Book a private discovery session to map your market opportunity, technical roadmap, and growth engine.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/contact">
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Start a Project
              </Button>
            </Link>
            <Link href="/contact#inquiry-form">
              <Button variant="secondary" size="lg">
                Book a Consultation
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
