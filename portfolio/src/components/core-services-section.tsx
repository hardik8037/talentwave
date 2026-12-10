"use client";

import * as React from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clapperboard,
  Code2,
  Megaphone,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import {
  CORE_SERVICES_META,
  GROWTH_TRACKS_META,
} from "@/data/portfolio-meta";
import type { PortfolioGrowthTrack, PortfolioProjectItem } from "@/lib/cms/types";
import { ScrollReveal } from "@/components/scroll-reveal";
import { TiltCard3D } from "@/components/tilt-card-3d";
import { cn } from "@/lib/utils";

interface CoreServicesSectionProps {
  projects: PortfolioProjectItem[];
  serviceCounts: Record<string, number>;
  trackCounts: Record<PortfolioGrowthTrack, number>;
  onSelectService: (service: string) => void;
  onSelectTrack: (track: PortfolioGrowthTrack) => void;
}

const SERVICE_ICONS = {
  search: Search,
  "code-2": Code2,
  "share-2": Share2,
  target: Target,
  sparkles: Sparkles,
  clapperboard: Clapperboard,
  megaphone: Megaphone,
  "shopping-bag": ShoppingBag,
  users: Users,
};

const SERVICE_TAGLINES: Record<string, string> = {
  SEO: "SEARCH & REACH",
  "Web Development": "CREATIVE & ENGINEERING",
  "Social Media": "DISTRIBUTION & COMMUNITY",
  "Social Media Management": "CHANNEL MANAGEMENT",
  "Google Ads": "TARGETING & SCALE",
  "Meta Ads": "PAID SOCIAL ACQUISITION",
  "Shopify Development": "E-COMMERCE STOREFRONTS",
  "AI Jewellery Shoot": "AI STUDIO IMAGERY",
  "AI Reels": "SHORT-FORM PRODUCTION",
};

function CoreServicesSectionComponent({
  projects,
  serviceCounts,
  trackCounts,
  onSelectService,
  onSelectTrack,
}: CoreServicesSectionProps) {
  const { trackSummaries, serviceClientsMap } = React.useMemo(() => {
    const tMap: Record<PortfolioGrowthTrack, PortfolioProjectItem[]> = {
      india: [],
      australia: [],
      jewellery: [],
    };
    const sMap: Record<string, PortfolioProjectItem[]> = {};
    for (const p of projects) {
      tMap[p.growthTrack].push(p);
      for (const s of p.servicesDelivered) {
        if (!sMap[s]) sMap[s] = [];
        sMap[s].push(p);
      }
    }
    return { trackSummaries: tMap, serviceClientsMap: sMap };
  }, [projects]);

  return (
    <>
      {/* 03 / CORE CAPABILITIES */}
      <section
        id="services"
        className="portfolio-section-opt relative z-20 w-full bg-[#08090B] py-16 sm:py-20 lg:py-24 overflow-x-clip"
      >
        <div className="container-fluid relative z-10">
          <ScrollReveal>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 sm:pb-4">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan shadow-[0_0_8px_#0CC0FD]" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  CAPABILITIES REPRESENTED
                </span>
              </div>

              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                03 / CORE SERVICES
              </span>
            </div>

            <div className="max-w-2xl pt-2">
              <h2 className="font-display text-3xl font-bold tracking-tight text-primary-text sm:text-4xl lg:text-5xl">
                Core Services Across Our{" "}
                <span className="font-editorial italic font-normal text-cyan">
                  Client Roster
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-secondary-text sm:text-base">
                Click any discipline below to immediately filter our client
                portfolio by that capability.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {CORE_SERVICES_META.map((svc, idx) => {
              const Icon = SERVICE_ICONS[svc.icon];
              const count = serviceCounts[svc.name] ?? 0;
              const numLabel = `0${idx + 1}`;
              const tagline = SERVICE_TAGLINES[svc.name] ?? "CAPABILITY";
              const serviceClients = serviceClientsMap[svc.name] ?? [];
              const previewBrands = serviceClients.slice(0, 3).map((c) => c.clientName);
              const extraBrandsCount = Math.max(0, serviceClients.length - 3);

              return (
                <ScrollReveal key={svc.name} delay={idx * 55} className="h-full">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectService(svc.name)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectService(svc.name);
                      }
                    }}
                    aria-label={`${svc.name}: ${count} active brands. Hover for client list or activate to filter portfolio.`}
                    className="flip-card-perspective min-h-[365px] sm:min-h-[385px] h-full w-full cursor-pointer select-none rounded-3xl focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-4"
                  >
                    <div className="flip-card-inner rounded-3xl">
                      {/* FRONT FACE (Main-site 3D Liquid Glass Card Architecture) */}
                      <div
                        className={cn(
                          "flip-card-front liquid-glass-3d p-6 sm:p-7 flex flex-col justify-between group",
                          svc.isAiCreative && "portfolio-card-gold"
                        )}
                      >
                        <div
                          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
                          aria-hidden="true"
                        />

                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                            <span
                              className={cn(
                                "font-mono text-2xl sm:text-3xl font-bold shrink-0",
                                svc.isAiCreative ? "text-gold" : "text-cyan"
                              )}
                            >
                              {numLabel}
                            </span>
                            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-secondary-text font-medium text-right">
                              {tagline}
                            </span>
                          </div>

                          <h3 className="font-display text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-primary-text group-hover:text-white transition-colors leading-snug">
                            {svc.name}
                          </h3>

                          <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed">
                            {svc.description}
                          </p>

                          <div className="pt-2.5 border-t border-white/[0.08]">
                            <div className="flex flex-wrap gap-1.5 sm:gap-2">
                              <span
                                className={cn(
                                  "px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-mono liquid-glass-subtle border",
                                  svc.isAiCreative
                                    ? "border-gold/35 text-amber-300"
                                    : "border-cyan/35 text-cyan"
                                )}
                              >
                                {count} Active {count === 1 ? "Brand" : "Brands"}
                              </span>
                              {previewBrands.map((brand) => (
                                <span
                                  key={brand}
                                  className="px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-mono liquid-glass-subtle text-secondary-text border border-white/[0.12] group-hover:border-white/[0.22] group-hover:text-primary-text transition-colors"
                                >
                                  {brand}
                                </span>
                              ))}
                              {extraBrandsCount > 0 && (
                                <span className="px-2.5 py-1 rounded-full text-[11px] font-mono liquid-glass-subtle text-tertiary-text border border-white/[0.10]">
                                  +{extraBrandsCount} more
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div
                          className={cn(
                            "pt-3 border-t border-white/[0.06] flex items-center justify-between",
                            svc.isAiCreative ? "text-gold" : "text-cyan"
                          )}
                        >
                          <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                            Filter Practice
                          </span>
                          <ArrowUpRight
                            className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      {/* BACK FACE (Active Client Roster & Direct Filter Action) */}
                      <div
                        className={cn(
                          "flip-card-back liquid-glass-premium p-6 sm:p-7 flex flex-col justify-between border",
                          svc.isAiCreative
                            ? "border-gold/45 shadow-[0_0_32px_-4px_rgba(245,158,11,0.18)]"
                            : "border-cyan/45 shadow-[0_0_32px_-4px_rgba(12,192,253,0.18)]"
                        )}
                      >
                        <div
                          className={cn(
                            "absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent pointer-events-none",
                            svc.isAiCreative ? "via-gold" : "via-cyan"
                          )}
                          aria-hidden="true"
                        />

                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                            <span
                              className={cn(
                                "font-mono text-xs font-bold tracking-wider uppercase",
                                svc.isAiCreative ? "text-gold" : "text-cyan"
                              )}
                            >
                              {numLabel} • {count} CLIENT{count === 1 ? "" : "S"}
                            </span>
                            <Icon
                              className={cn(
                                "h-4 w-4",
                                svc.isAiCreative ? "text-gold" : "text-cyan"
                              )}
                              aria-hidden="true"
                            />
                          </div>

                          <p className="font-display text-sm font-semibold text-primary-text">
                            Brands Delivered Under {svc.name}:
                          </p>

                          <ul className="space-y-2 pt-0.5">
                            {serviceClients.slice(0, 5).map((client) => (
                              <li
                                key={client.id}
                                className="flex items-center justify-between gap-2 text-xs sm:text-[13px]"
                              >
                                <span className="flex items-center gap-2 text-primary-text/95 truncate">
                                  {svc.isAiCreative ? (
                                    <Sparkles
                                      className="h-3.5 w-3.5 shrink-0 text-gold"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <CheckCircle2
                                      className="h-3.5 w-3.5 shrink-0 text-cyan"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="truncate">{client.clientName}</span>
                                </span>
                                <span className="font-mono text-[10px] text-tertiary-text shrink-0">
                                  {client.countryMarket}
                                </span>
                              </li>
                            ))}
                            {serviceClients.length > 5 && (
                              <li className="font-mono text-[11px] text-tertiary-text pl-5">
                                +{serviceClients.length - 5} more in roster
                              </li>
                            )}
                          </ul>
                        </div>

                        <div className="pt-3 border-t border-white/[0.08]">
                          <span
                            className={cn(
                              "w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-mono font-semibold uppercase tracking-wider transition-all border",
                              svc.isAiCreative
                                ? "border-gold/45 bg-gold/10 text-amber-300"
                                : "border-cyan/45 bg-cyan/10 text-cyan"
                            )}
                          >
                            <span>
                              View {count} {svc.name} Brands
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 / GROWTH TRACKS */}
      <section
        id="tracks"
        className="portfolio-section-opt relative z-20 w-full bg-[#08090B] py-16 sm:py-20 lg:py-24 overflow-x-clip"
      >
        <div className="container-fluid relative z-10">
          <ScrollReveal>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 sm:pb-4">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan shadow-[0_0_8px_#0CC0FD]" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  REGIONAL &amp; VERTICAL SPECIALIZATION
                </span>
              </div>

              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                04 / GROWTH TRACKS
              </span>
            </div>

            <div className="max-w-2xl pt-2">
              <h2 className="font-display text-3xl font-bold tracking-tight text-primary-text sm:text-4xl lg:text-5xl">
                Three Specialized{" "}
                <span className="font-editorial italic font-normal text-cyan">
                  Growth Tracks
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-secondary-text sm:text-base">
                Our client base spans dedicated local visibility in India,
                full-stack digital engineering in Australia, and specialized AI
                creative production for jewellery brands.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:gap-8 lg:grid-cols-3">
            {GROWTH_TRACKS_META.map((track, idx) => {
              const trackProjects = trackSummaries[track.id];
              const count = trackCounts[track.id] ?? trackProjects.length;
              const numLabel = `0${idx + 1}`;
              return (
                <ScrollReveal key={track.id} delay={idx * 75} className="h-full">
                  <TiltCard3D
                    isGold={Boolean(track.isGold)}
                    maxTilt={5}
                    className="flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7 space-y-5"
                  >
                    <div
                      className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />

                    <div className="space-y-4 [transform:translateZ(14px)]">
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                        <span
                          className={cn(
                            "font-mono text-2xl sm:text-3xl font-bold",
                            track.isGold ? "text-gold" : "text-cyan"
                          )}
                        >
                          {numLabel}
                        </span>
                        <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-secondary-text font-medium">
                          {track.badge} · {count} BRANDS
                        </span>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                        {track.title}
                      </h3>

                      <p className="font-body text-xs sm:text-sm leading-relaxed text-secondary-text">
                        {track.description}
                      </p>

                      <div className="pt-3 border-t border-white/[0.08]">
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {trackProjects.map((p) => (
                            <span
                              key={p.id}
                              className="px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-mono liquid-glass-subtle text-secondary-text border border-white/[0.12] group-hover:border-white/[0.22] group-hover:text-primary-text transition-colors"
                            >
                              {p.clientName}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectTrack(track.id)}
                      className={cn(
                        "pt-3 border-t border-white/[0.06] flex w-full cursor-pointer items-center justify-between font-mono text-xs font-semibold uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-4 rounded-md",
                        track.isGold
                          ? "text-gold hover:text-amber-300"
                          : "text-cyan hover:text-cyan-hover"
                      )}
                    >
                      <span>{track.filterButtonLabel}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </button>
                  </TiltCard3D>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

export const CoreServicesSection = React.memo(CoreServicesSectionComponent);
