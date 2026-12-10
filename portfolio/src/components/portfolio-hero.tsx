"use client";

import * as React from "react";
import { ArrowDown, ArrowUpRight, MessageCircle, Sparkles } from "lucide-react";
import { GROWTH_TRACKS_META } from "@/data/portfolio-meta";
import type { PortfolioGrowthTrack, PortfolioProjectItem } from "@/lib/cms/types";
import { ClientMarquee } from "@/components/client-marquee";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

interface PortfolioHeroProps {
  projects: PortfolioProjectItem[];
  trackCounts: Record<PortfolioGrowthTrack, number>;
  serviceCount: number;
  distinctCountriesCount: number;
  totalEngagements: number;
  onJumpToTrack: (track: PortfolioGrowthTrack) => void;
  onSelectProject: (project: PortfolioProjectItem) => void;
}

function PortfolioHeroComponent({
  projects,
  trackCounts,
  serviceCount,
  distinctCountriesCount,
  totalEngagements,
  onJumpToTrack,
  onSelectProject,
}: PortfolioHeroProps) {
  const totalBrands = projects.length;
  const jewelleryCount = trackCounts.jewellery ?? 0;

  const metrics = [
    {
      index: "01 // BRANDS",
      value: `${totalBrands}`,
      label: "Active Client Partnerships",
      isGold: false,
    },
    {
      index: "02 // MARKETS",
      value: String(distinctCountriesCount).padStart(2, "0"),
      label: "Global Regions (IN & AU)",
      isGold: false,
    },
    {
      index: "03 // CAPABILITIES",
      value: String(serviceCount).padStart(2, "0"),
      label: "Core Digital Services",
      isGold: false,
    },
    {
      index: "04 // AI CREATIVE",
      value: String(jewelleryCount).padStart(2, "0"),
      label: "Jewellery Houses",
      isGold: true,
    },
  ];

  return (
    <section
      id="top"
      className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-x-clip bg-[#08090B]"
    >
      {/* Subtle Ambient Obsidian + Cyan + Deep Violet Glow (zero CSS blur filter cost) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-24 right-0 h-[620px] w-[780px]"
          style={{
            background:
              "radial-gradient(circle, rgba(12,192,253,0.10) 0%, rgba(59,10,107,0.08) 42%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-0 left-0 h-[420px] w-[540px]"
          style={{
            background:
              "radial-gradient(circle, rgba(59,10,107,0.12) 0%, rgba(12,192,253,0.04) 45%, transparent 72%)",
          }}
        />
      </div>

      {/* Main Content tightly composed & vertically balanced across phones, laptops & desktops */}
      <div className="relative z-10 container-fluid flex-1 flex flex-col justify-center pt-22 sm:pt-24 pb-4 sm:pb-6">
        <div className="my-auto w-full space-y-7 sm:space-y-8 lg:space-y-11">
          <div className="grid w-full grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10 xl:gap-14">
            {/* Left Column: Original Hero Heading + Editorial Controls */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] sm:text-xs tracking-[0.22em] uppercase">
                <span className="inline-flex items-center gap-2 text-cyan font-semibold">
                  <Sparkles className="h-3.5 w-3.5 text-cyan shrink-0" aria-hidden="true" />
                  <span>INDIA &amp; AUSTRALIA · OFFICIAL AGENCY PORTFOLIO</span>
                </span>
              </div>

              <h1 className="font-display text-[2.15rem] sm:text-5xl md:text-6xl xl:text-[4.35rem] font-bold tracking-tight text-primary-text leading-[1.06]">
              Digital Growth &amp;{" "}
              <span className="font-editorial italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-cyan via-sky-300 to-amber-300">
                AI Creative
              </span>{" "}
              for Ambitious Brands.
            </h1>

            <p className="font-body max-w-2xl text-base sm:text-lg leading-relaxed text-secondary-text">
              Explore {totalBrands === 11 ? "eleven" : totalBrands} active client
              partnerships powered by{" "}
              <strong className="font-semibold text-primary-text">
                TalentWave Digital
              </strong>
              —spanning local SEO in India, full-stack web &amp; Google Ads
              growth in Australia, and studio-grade AI Jewellery Shoots &amp;
              Reels.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <a
                href="#portfolio"
                className="inline-flex items-center justify-center gap-2.5 rounded-md bg-cyan px-7 py-3.5 font-display text-sm sm:text-base font-semibold text-canvas shadow-[0_0_24px_rgba(12,192,253,0.28)] transition-all duration-200 hover:bg-cyan-hover hover:shadow-[0_0_30px_rgba(12,192,253,0.4)] focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2"
              >
                <span>Explore All {totalBrands} Brands</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={buildWhatsAppUrl(
                  "Hi TalentWave Digital, I saw your portfolio and would like to discuss a project."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-md border border-border-subtle bg-surface/80 px-7 py-3.5 font-display text-sm sm:text-base font-medium text-primary-text transition-all duration-200 hover:bg-surface-hover hover:border-border-hover focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2"
              >
                <MessageCircle
                  className="h-4 w-4 text-cyan"
                  aria-hidden="true"
                />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            {/* Track Jump Pills */}
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px]">
              <span className="font-mono text-[11px] uppercase tracking-widest text-tertiary-text">
                TRACKS:
              </span>
              {GROWTH_TRACKS_META.map((track) => {
                const count = trackCounts[track.id] ?? 0;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onJumpToTrack(track.id)}
                    className={cn(
                      "group inline-flex cursor-pointer items-center gap-1.5 font-display font-medium transition-colors focus-visible:outline-2 focus-visible:outline-cyan rounded-sm",
                      track.isGold
                        ? "text-amber-300/90 hover:text-gold"
                        : "text-secondary-text hover:text-cyan"
                    )}
                  >
                    <span>{track.shortTitle}</span>
                    <span className="font-mono text-[11px] text-tertiary-text">
                      ({count})
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Interactive Orbital Constellation (sm+) + Compact Adaptive Track Summary (<sm) */}
          <div className="lg:col-span-5 flex items-center justify-center">
            {/* Compact Mobile Roster Card so mobile Hero + Metrics + Marquee fit cleanly */}
            <div className="sm:hidden w-full grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onJumpToTrack("india")}
                className="liquid-glass-3d cursor-pointer rounded-xl p-2.5 text-left"
              >
                <span className="block font-mono text-[9px] uppercase tracking-wider text-cyan">
                  India
                </span>
                <span className="block font-display text-xs font-bold text-primary-text">
                  {trackCounts.india ?? 0} Brands
                </span>
              </button>
              <button
                type="button"
                onClick={() => onJumpToTrack("australia")}
                className="liquid-glass-3d cursor-pointer rounded-xl p-2.5 text-left"
              >
                <span className="block font-mono text-[9px] uppercase tracking-wider text-cyan">
                  Australia
                </span>
                <span className="block font-display text-xs font-bold text-primary-text">
                  {trackCounts.australia ?? 0} Partners
                </span>
              </button>
              <button
                type="button"
                onClick={() => onJumpToTrack("jewellery")}
                className="liquid-glass-3d portfolio-card-gold cursor-pointer rounded-xl p-2.5 text-left"
              >
                <span className="block font-mono text-[9px] uppercase tracking-wider text-gold">
                  Jewellery AI
                </span>
                <span className="block font-display text-xs font-bold text-primary-text">
                  {jewelleryCount} Studios
                </span>
              </button>
            </div>

            <div className="hidden sm:flex relative w-full max-w-[360px] lg:max-w-[440px] aspect-square items-center justify-center">
              {/* Architectural SVG Orbital Constellation */}
              <svg
                viewBox="0 0 420 420"
                className="w-full h-full overflow-visible select-none"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="twHeroCoreGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#0CC0FD" stopOpacity="0.26" />
                    <stop offset="55%" stopColor="#3B0A6B" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#08090B" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="twOrbitStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0CC0FD" stopOpacity="0.55" />
                    <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.45" />
                  </linearGradient>
                </defs>

                {/* Volumetric background glow */}
                <circle cx="210" cy="210" r="190" fill="url(#twHeroCoreGlow)" />

                {/* Outer dashed orbital ring */}
                <circle
                  cx="210"
                  cy="210"
                  r="168"
                  fill="none"
                  stroke="url(#twOrbitStroke)"
                  strokeWidth="1.25"
                  strokeDasharray="6 8"
                />

                {/* Inner geometric rings */}
                <circle
                  cx="210"
                  cy="210"
                  r="122"
                  fill="none"
                  stroke="rgba(12,192,253,0.22)"
                  strokeWidth="1"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="76"
                  fill="rgba(21,23,28,0.72)"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />

                {/* Track connection rays from center to satellite nodes */}
                <line
                  x1="210"
                  y1="210"
                  x2="92"
                  y2="110"
                  stroke="rgba(12,192,253,0.35)"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />
                <line
                  x1="210"
                  y1="210"
                  x2="332"
                  y2="132"
                  stroke="rgba(12,192,253,0.45)"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />
                <line
                  x1="210"
                  y1="210"
                  x2="238"
                  y2="352"
                  stroke="rgba(245,158,11,0.42)"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />
              </svg>

              {/* Center Architectural Emblem Overlay */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <img
                  src="/assets/main-logo.png"
                  alt=""
                  width={56}
                  height={33}
                  className="h-7 w-auto object-contain opacity-95"
                />
                <span className="mt-2 font-display text-2xl font-bold text-primary-text">
                  {totalEngagements}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">
                  Engagements
                </span>
              </div>

              {/* Interactive Orbital Track Badges positioned along constellation anchors */}
              <button
                type="button"
                onClick={() => onJumpToTrack("india")}
                className="liquid-glass-3d absolute left-2 top-8 sm:left-4 sm:top-12 cursor-pointer rounded-xl px-3.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-cyan"
              >
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan">
                  India · SEO &amp; Social
                </span>
                <span className="block font-display text-xs font-bold text-primary-text">
                  {trackCounts.india ?? 0} Local Brands
                </span>
              </button>

              <button
                type="button"
                onClick={() => onJumpToTrack("australia")}
                className="liquid-glass-3d absolute right-0 top-14 sm:right-2 sm:top-16 cursor-pointer rounded-xl px-3.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-cyan"
              >
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan">
                  Australia · Full-Stack
                </span>
                <span className="block font-display text-xs font-bold text-primary-text">
                  {trackCounts.australia ?? 0} Growth Partners
                </span>
              </button>

              <button
                type="button"
                onClick={() => onJumpToTrack("jewellery")}
                className="liquid-glass-3d portfolio-card-gold absolute bottom-6 right-8 sm:bottom-8 sm:right-12 cursor-pointer rounded-xl px-3.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-cyan"
              >
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-gold">
                  AI Jewellery Creative
                </span>
                <span className="block font-display text-xs font-bold text-primary-text">
                  {jewelleryCount} Studio Brands
                </span>
              </button>
            </div>
          </div>
        </div>

          {/* Bottom Architectural Metrics tightly coupled with Hero Content */}
          <div className="border-t border-white/[0.06] pt-6 sm:pt-7">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-8">
              {metrics.map((m) => (
                <div key={m.index} className="space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-tertiary-text">
                    {m.index}
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span
                      className={cn(
                        "font-display text-2xl sm:text-3xl font-bold tracking-tight",
                        m.isGold ? "text-gold" : "text-primary-text"
                      )}
                    >
                      {m.value}
                    </span>
                    <span className="font-display text-xs sm:text-sm font-medium text-secondary-text truncate">
                      {m.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Continuous Marquee docked cleanly along bottom of the Hero fold */}
      <div className="relative z-10 w-full pb-2 sm:pb-3">
        <ClientMarquee projects={projects} onSelectProject={onSelectProject} />
      </div>
    </section>
  );
}

export const PortfolioHero = React.memo(PortfolioHeroComponent);
