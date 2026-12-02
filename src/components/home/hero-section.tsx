"use client";

import * as React from "react";
import Link from "next/link";
import { WorldCanvasWrapper } from "@/components/hero/world-canvas-wrapper";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight } from "lucide-react";
import type { CmsPageHeroConfig } from "@/lib/cms";

interface HeroSectionProps {
  onScrollProgress?: (progress: number) => void;
  heroConfig?: CmsPageHeroConfig | null;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onScrollProgress,
  heroConfig,
}) => {
  const topTag =
    heroConfig?.topTag?.trim() ||
    "TALENTWAVE DIGITAL · DIGITAL MARKETING AGENCY";
  const leftWord = heroConfig?.leftWord?.trim() || "DIFFERENT";
  const rightWord = heroConfig?.rightWord?.trim() || "GROWTH";
  const manifestoBadge =
    heroConfig?.manifestoBadge?.trim() || "AGENCY MANIFESTO";
  const manifestoHeading =
    heroConfig?.manifestoHeading?.trim() ||
    "TALENTWAVE DIGITAL IS A DIGITAL MARKETING AGENCY AT THE INTERSECTION OF STRATEGY, CREATIVITY AND TECHNOLOGY. WE BUILD EXPERIENCES THAT HELP BRANDS GROW.";
  const manifestoBody =
    heroConfig?.manifestoBody?.trim() ||
    "We bring marketing campaigns, web experiences, content and automation together to help ambitious businesses build authority and scale.";
  const cornerPillars =
    heroConfig?.cornerPillars?.trim() || "STRATEGY · CREATIVE · AUTOMATION";
  const ctaLabel = heroConfig?.ctaLabel?.trim() || "START A PROJECT";
  const ctaHref = heroConfig?.ctaHref?.trim() || "/contact";
  const scrollProgressRef = React.useRef(0);
  const scrollTrackRef = React.useRef<HTMLDivElement>(null);
  const heroTypographyRef = React.useRef<HTMLDivElement>(null);
  const leftColDesktopRef = React.useRef<HTMLDivElement>(null);
  const rightColDesktopRef = React.useRef<HTMLDivElement>(null);
  const leftColMobileRef = React.useRef<HTMLDivElement>(null);
  const rightColMobileRef = React.useRef<HTMLDivElement>(null);
  const manifestoRef = React.useRef<HTMLDivElement>(null);
  const isHeroInViewRef = React.useRef(true);
  const lastProgressRef = React.useRef(-1);
  const layoutGeometryRef = React.useRef({ offsetTop: 0, totalScrollable: 0 });

  // High-performance bidirectional scroll progression listener with direct DOM updates
  // Completely avoids React re-renders and eliminates layout thrashing
  React.useEffect(() => {
    let ticking = false;

    // Measure layout geometry once on mount and resize only (never during active scroll)
    const measureGeometry = () => {
      if (scrollTrackRef.current) {
        const el = scrollTrackRef.current;
        const offsetTop = el.offsetTop;
        const totalScrollable = Math.max(0, el.offsetHeight - window.innerHeight);
        layoutGeometryRef.current = { offsetTop, totalScrollable };
      }
    };

    // Intersection observer: pause scroll computations when hero track is completely out of view
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          isHeroInViewRef.current = entry.isIntersecting;
        }
      },
      { rootMargin: "100px", threshold: 0 }
    );

    if (scrollTrackRef.current) {
      observer.observe(scrollTrackRef.current);
    }

    const updateDOM = (progress: number) => {
      // Stage 1 typography: full opacity at 0, drifts apart and fades out cleanly (0.12 - 0.30)
      if (heroTypographyRef.current) {
        const heroOpacity = Math.max(0, Math.min(1, (0.30 - progress) / 0.16));
        const heroTranslateX = progress * 140;
        heroTypographyRef.current.style.opacity = `${heroOpacity}`;
        heroTypographyRef.current.style.pointerEvents = heroOpacity > 0.05 ? "auto" : "none";

        if (leftColDesktopRef.current) {
          leftColDesktopRef.current.style.transform = `translateX(-${heroTranslateX}px)`;
        }
        if (rightColDesktopRef.current) {
          rightColDesktopRef.current.style.transform = `translateX(${heroTranslateX}px)`;
        }
        if (leftColMobileRef.current) {
          leftColMobileRef.current.style.transform = `translateX(-${heroTranslateX * 0.5}px)`;
        }
        if (rightColMobileRef.current) {
          rightColMobileRef.current.style.transform = `translateX(${heroTranslateX * 0.5}px)`;
        }
      }

      // Stage 3 & 4 Editorial Manifesto: emerges smoothly during smoke blast (from ~0.26)
      if (manifestoRef.current) {
        const manifestoOpacity = Math.max(0, Math.min(1, (progress - 0.26) / 0.10));
        manifestoRef.current.style.opacity = `${manifestoOpacity}`;
        manifestoRef.current.style.pointerEvents = progress >= 0.24 ? "auto" : "none";
        manifestoRef.current.style.display = progress >= 0.22 ? "flex" : "none";
      }
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          ticking = false;

          // Skip calculations if hero track is completely out of view and already at boundary
          if (!isHeroInViewRef.current) {
            return;
          }

          const scrollTop = window.scrollY || document.documentElement.scrollTop;
          const { offsetTop, totalScrollable } = layoutGeometryRef.current;

          if (totalScrollable > 0) {
            const currentScroll = scrollTop - offsetTop;
            const progress = Math.min(Math.max(currentScroll / totalScrollable, 0), 1);

            // Bounded deduplication: skip DOM updates if progress has stabilized at 0 or 1
            if (
              (progress === 0 && lastProgressRef.current === 0) ||
              (progress === 1 && lastProgressRef.current === 1)
            ) {
              return;
            }

            lastProgressRef.current = progress;
            scrollProgressRef.current = progress;
            updateDOM(progress);
            if (onScrollProgress) {
              onScrollProgress(progress);
            }
          }
        });
        ticking = true;
      }
    };

    measureGeometry();
    handleScroll();

    const handleResize = () => {
      measureGeometry();
      handleScroll();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [onScrollProgress]);

  return (
    <div className="relative bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">
      {/* ─── 260vh NATURAL SCROLL TRACK (ZERO DEAD SCROLL SPACE) ──────────────── */}
      <div ref={scrollTrackRef} className="relative h-[260vh]">
        {/* ─── STICKY VIEWPORT CONTAINER (PINS HERO SMOOTHLY THROUGH SCROLL TRACK) ── */}
        <div
          className="sticky top-0 h-screen w-full overflow-hidden"
          style={{ zIndex: 10 }}
        >
          {/* Full-bleed 3D Canvas Background (Remains 100% visible, soft bottom feather into #08090B) */}
          <div className="absolute inset-0 w-full h-full pointer-events-auto">
            <WorldCanvasWrapper
              scrollProgress={0}
              scrollProgressRef={scrollProgressRef}
            />
          </div>

          {/* Bottom Feather into #08090B (Zero-cost GPU gradient overlay instead of expensive CSS canvas mask) */}
          <div
            className="absolute inset-x-0 bottom-0 h-44 pointer-events-none bg-gradient-to-b from-transparent via-[#08090B]/60 to-[#08090B]"
            aria-hidden="true"
          />

          {/* Subtle cinematic vignette */}
          <div
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_45%,#08090B_100%)] opacity-70"
            aria-hidden="true"
          />

          {/* ─── FLUID FULL-WIDTH EDITORIAL DOM OVERLAY ─────────────────────── */}
          <div className="relative z-20 h-full w-full flex flex-col justify-between pt-24 sm:pt-28 pb-6 sm:pb-8 px-6 sm:px-12 lg:px-16 xl:px-24 2xl:px-32 pointer-events-none">
            {/* Top Micro-Utilities (Clean & Uncluttered) */}
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-secondary-text hidden sm:inline drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                {topTag}
              </span>
            </div>

            {/* ─── STAGE 1: MASSIVE EDITORIAL TYPOGRAPHY (0% - 32% SCROLL) ─────── */}
            <div
              ref={heroTypographyRef}
              className="absolute inset-x-6 sm:inset-x-12 lg:inset-x-16 xl:inset-x-24 top-1/2 -translate-y-1/2 pointer-events-none select-none transition-none"
              style={{ opacity: 1 }}
            >
              {/* Desktop / Tablet: Flanking Left & Right */}
              <div className="hidden md:flex items-center justify-between">
                {/* Left Column */}
                <div ref={leftColDesktopRef} className="w-[38%] text-left will-change-transform">
                  <h1 className="font-editorial text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] 2xl:text-[11.5rem] leading-[0.88] tracking-tight text-primary-text drop-shadow-[0_8px_32px_rgba(8,9,11,0.95)]">
                    {leftWord}
                  </h1>
                </div>

                {/* Central Corridor for 3D Sculpture */}
                <div className="w-[24%] h-24 pointer-events-none" aria-hidden="true" />

                {/* Right Column */}
                <div ref={rightColDesktopRef} className="w-[38%] text-right pt-6 sm:pt-12 will-change-transform">
                  <h1 className="font-editorial text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] 2xl:text-[11.5rem] leading-[0.88] tracking-tight text-primary-text drop-shadow-[0_8px_32px_rgba(8,9,11,0.95)]">
                    {rightWord}
                  </h1>
                </div>
              </div>

              {/* Mobile (< md): Staggered Top-Left and Bottom-Right */}
              <div className="flex flex-col md:hidden justify-between h-[52vh]">
                <div ref={leftColMobileRef} className="text-left will-change-transform">
                  <h1 className="font-editorial text-5xl sm:text-6xl leading-none tracking-tight text-primary-text drop-shadow-[0_4px_24px_rgba(8,9,11,0.95)]">
                    {leftWord}
                  </h1>
                </div>
                <div ref={rightColMobileRef} className="text-right pt-8 will-change-transform">
                  <h1 className="font-editorial text-5xl sm:text-6xl leading-none tracking-tight text-primary-text drop-shadow-[0_4px_24px_rgba(8,9,11,0.95)]">
                    {rightWord}
                  </h1>
                </div>
              </div>
            </div>

            {/* ─── STAGE 3: CENTERED EDITORIAL MANIFESTO (CLEAN BORDERLESS PRESENTATION) ─── */}
            <div
              ref={manifestoRef}
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 sm:px-12 lg:px-16 select-none transition-none"
              style={{ opacity: 0, display: "none" }}
            >
              <div className="max-w-4xl xl:max-w-5xl mx-auto flex flex-col items-center">
                {/* Manifesto Label Badge */}
                <div className="mb-4 sm:mb-6">
                  <Badge
                    variant="cyan"
                    size="sm"
                    className="font-mono text-[10px] sm:text-xs tracking-[0.25em] uppercase px-3.5 py-1 bg-[#08090B]/80 border-cyan/40 text-cyan backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.8)]"
                  >
                    {manifestoBadge}
                  </Badge>
                </div>

                {/* Primary Manifesto Statement (Dark White · Razor Sharp Contrast · No Background Box) */}
                <h2
                  className="font-editorial text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-[2.5rem] text-[#E2E8F0] font-normal leading-[1.2] sm:leading-[1.22] tracking-wide uppercase drop-shadow-[0_4px_30px_rgba(0,0,0,0.98)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
                  style={{ textShadow: "0 2px 14px rgba(0,0,0,0.98), 0 4px 28px rgba(0,0,0,0.95)" }}
                >
                  {manifestoHeading}
                </h2>

                {/* Supporting Principle (Dark White · Razor Sharp Contrast · No Background Box) */}
                <p
                  className="font-body text-xs sm:text-sm md:text-base lg:text-lg text-[#CBD5E1] font-normal max-w-2xl mt-4 sm:mt-6 leading-relaxed drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                  style={{ textShadow: "0 2px 12px rgba(0,0,0,0.95)" }}
                >
                  {manifestoBody}
                </p>
              </div>
            </div>

            {/* ─── CORNER CONTROLS (CLEAN BRAND LINE & ACTION) ─────────────────── */}
            <div className="relative z-20 flex flex-col justify-between h-full pointer-events-none">
              {/* Top Row Spacer */}
              <div className="h-6" />

              {/* Bottom Left: Clean Brand Line & Action */}
              <div className="flex items-end justify-between gap-4 sm:gap-6 pt-4 sm:pt-6">
                <div className="space-y-1.5 sm:space-y-2 pointer-events-auto">
                  <p className="font-display text-[11px] sm:text-xs uppercase tracking-widest text-secondary-text font-semibold leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                    {cornerPillars}
                  </p>
                  <Link
                    href={ctaHref}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs text-cyan hover:text-white transition-colors group cursor-pointer"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
