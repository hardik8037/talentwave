"use client";

import * as React from "react";

export interface HeroStaticFallbackProps {
  conceptName?: string;
  scrollProgress?: number;
  prefersReducedMotion?: boolean;
  className?: string;
}

interface FallbackFrame {
  progress: number;
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
}

// 5 Curated High-Resolution Renders from the Approved 3D Hero Scene (Electric Cyan Brand Transformation)
const FALLBACK_FRAMES: FallbackFrame[] = [
  {
    progress: 0.0,
    desktopSrc: "/images/hero-fallback/stage-0-sculpture.webp",
    mobileSrc: "/images/hero-fallback/mobile-stage-0-sculpture.webp",
    alt: "Talentwave Digital - 3D Organic Radial Sculpture with Faceted Electric Cyan Jewel Nucleus",
  },
  {
    progress: 0.15,
    desktopSrc: "/images/hero-fallback/stage-1-initiation.webp",
    mobileSrc: "/images/hero-fallback/mobile-stage-1-initiation.webp",
    alt: "Talentwave Digital - Radial Sculpture Opening & Electric Cyan Shockwave Initiation",
  },
  {
    progress: 0.35,
    desktopSrc: "/images/hero-fallback/stage-2-billow.webp",
    mobileSrc: "/images/hero-fallback/mobile-stage-2-billow.webp",
    alt: "Talentwave Digital - Midway Volumetric Cyan-Blue Smoke Billow Surge",
  },
  {
    progress: 0.57,
    desktopSrc: "/images/hero-fallback/stage-3-blast.webp",
    mobileSrc: "/images/hero-fallback/mobile-stage-3-blast.webp",
    alt: "Talentwave Digital - Fully Expanded Volumetric Cyan Smoke Blast with Radiant Center",
  },
  {
    progress: 0.85,
    desktopSrc: "/images/hero-fallback/stage-4-dispersal.webp",
    mobileSrc: "/images/hero-fallback/mobile-stage-4-dispersal.webp",
    alt: "Talentwave Digital - Wide Atmospheric Cyan-Blue Smoke Dispersal",
  },
];

/**
 * Calculates continuous, smooth piecewise opacity for each frame based on scroll progress.
 * Guarantees that the sum of weights between active adjacent frames equals 1.0,
 * eliminating brightness dips, flicker, and stepping artifacts.
 */
function getFrameOpacity(
  index: number,
  sp: number,
  reducedMotion: boolean
): number {
  if (reducedMotion) {
    return index === 0 ? 1.0 : 0.0;
  }

  const current = FALLBACK_FRAMES[index].progress;
  const prev = index > 0 ? FALLBACK_FRAMES[index - 1].progress : null;
  const next =
    index < FALLBACK_FRAMES.length - 1
      ? FALLBACK_FRAMES[index + 1].progress
      : null;

  if (sp <= current) {
    if (prev === null) return 1.0;
    if (sp < prev) return 0.0;
    return (sp - prev) / (current - prev);
  } else {
    if (next === null) return 1.0;
    if (sp > next) return 0.0;
    return 1.0 - (sp - current) / (next - current);
  }
}

export const HeroStaticFallback: React.FC<HeroStaticFallbackProps> = ({
  conceptName = "Organic Radial Sculpture",
  scrollProgress = 0,
  prefersReducedMotion = false,
  className = "",
}) => {
  const sp = Math.max(0, Math.min(1, scrollProgress));

  return (
    <div
      className={`relative w-full h-full min-h-screen overflow-hidden bg-[#08090B] select-none ${className}`}
      aria-label={`Visual presentation of ${conceptName}`}
      role="region"
    >
      {/* ─── PRE-RENDERED SCROLL SEQUENCE (EXACT APPROVED 3D SCULPTURE & SMOKE) ── */}
      {FALLBACK_FRAMES.map((frame, index) => {
        const opacity = getFrameOpacity(index, sp, prefersReducedMotion);
        // Optimize rendering: keep active or transitioning frames in DOM with zero overhead
        const isVisible = opacity > 0.001;

        return (
          <div
            key={`fallback-frame-${index}`}
            className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-75"
            style={{
              opacity: isVisible ? opacity : 0,
              visibility: isVisible ? "visible" : "hidden",
              zIndex: index + 1,
            }}
            aria-hidden={index !== 0}
          >
            <picture className="w-full h-full block">
              {/* Mobile optimized vertical portrait crop */}
              <source
                media="(max-width: 768px)"
                srcSet={frame.mobileSrc}
                type="image/webp"
              />
              {/* Desktop wide cinematic render — All frames eagerly pre-decoded */}
              <img
                src={frame.desktopSrc}
                alt={index === 0 ? frame.alt : ""}
                loading="eager"
                fetchPriority={index === 0 ? "high" : "low"}
                decoding="async"
                className="w-full h-full object-cover object-center pointer-events-none"
              />
            </picture>
          </div>
        );
      })}

      {/* Subtle depth vignette consistent with live 3D viewport */}
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_45%,#08090B_100%)] opacity-70 z-10"
        aria-hidden="true"
      />
    </div>
  );
};
