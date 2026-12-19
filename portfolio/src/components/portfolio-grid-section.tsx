"use client";

import * as React from "react";
import {
  ArrowUpRight,
  ExternalLink,
  Search,
  SearchX,
  X,
} from "lucide-react";
import {
  GROWTH_TRACK_LABELS,
  type PortfolioGrowthTrack,
  type PortfolioProjectItem,
} from "@/lib/cms/types";
import { ScrollReveal } from "@/components/scroll-reveal";
import { TiltCard3D } from "@/components/tilt-card-3d";
import {
  cn,
  filterPortfolioProjects,
  getBrandInitials,
} from "@/lib/utils";

interface PortfolioGridSectionProps {
  projects: PortfolioProjectItem[];
  activeTrack: PortfolioGrowthTrack | "all";
  activeService: string | "all";
  searchQuery: string;
  trackCounts: Record<PortfolioGrowthTrack, number>;
  serviceCounts: Record<string, number>;
  onChangeTrack: (track: PortfolioGrowthTrack | "all") => void;
  onChangeService: (service: string | "all") => void;
  onChangeSearch: (query: string) => void;
  onResetFilters: () => void;
  onOpenProject: (project: PortfolioProjectItem) => void;
}

export function PortfolioGridSection({
  projects,
  activeTrack,
  activeService,
  searchQuery,
  trackCounts,
  serviceCounts,
  onChangeTrack,
  onChangeService,
  onChangeSearch,
  onResetFilters,
  onOpenProject,
}: PortfolioGridSectionProps) {
  const [failedLogoIds, setFailedLogoIds] = React.useState<Set<string>>(
    () => new Set()
  );

  const filteredProjects = React.useMemo(
    () =>
      filterPortfolioProjects(projects, {
        activeTrack,
        activeService,
        searchQuery,
      }),
    [projects, activeTrack, activeService, searchQuery]
  );

  const trackTabs: Array<{
    id: PortfolioGrowthTrack | "all";
    label: string;
    count: number;
  }> = [
    { id: "all", label: "All Work", count: projects.length },
    {
      id: "india",
      label: GROWTH_TRACK_LABELS.india,
      count: trackCounts.india ?? 0,
    },
    {
      id: "australia",
      label: GROWTH_TRACK_LABELS.australia,
      count: trackCounts.australia ?? 0,
    },
    {
      id: "jewellery",
      label: GROWTH_TRACK_LABELS.jewellery,
      count: trackCounts.jewellery ?? 0,
    },
  ];

  const availableServices = Object.keys(serviceCounts);
  const isFiltered =
    activeTrack !== "all" ||
    activeService !== "all" ||
    searchQuery.trim().length > 0;

  return (
    <section
      id="portfolio"
      className="portfolio-section-opt relative z-20 w-full bg-[#08090B] py-16 sm:py-20 lg:py-24 overflow-x-clip"
    >
      <div className="container-fluid relative z-10">
        <ScrollReveal>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 sm:pb-4">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan shadow-[0_0_8px_#0CC0FD]" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                SELECTED WORK
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              01 / CLIENT PORTFOLIO
            </span>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between pt-2">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-primary-text sm:text-4xl lg:text-5xl">
                Featured Client{" "}
                <span className="font-editorial italic font-normal text-cyan">
                  Portfolio
                </span>
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-secondary-text sm:text-base">
                Filter by regional growth track or digital capability, search
                any brand, and click a card to inspect the full scope of
                services.
              </p>
            </div>

            <div className="relative w-full lg:w-84">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-text"
                aria-hidden="true"
              />
              <label htmlFor="portfolioSearch" className="sr-only">
                Search portfolio by brand, domain, market, or service
              </label>
              <input
                id="portfolioSearch"
                type="search"
                value={searchQuery}
                onChange={(e) => onChangeSearch(e.target.value)}
                placeholder="Search brand, domain, or service..."
                className="w-full rounded-xl border border-white/[0.10] bg-surface py-2.5 pl-10 pr-9 text-sm text-primary-text placeholder:text-tertiary-text focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/20"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-secondary-text transition hover:text-primary-text focus-visible:outline-2 focus-visible:outline-cyan"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* 3D Liquid Glass Filter Dock */}
          <div className="mt-10 rounded-3xl liquid-glass-3d p-4 sm:p-5 lg:p-6 space-y-4 sm:space-y-5">
            <div
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
              aria-hidden="true"
            />
            {/* Row 1: Growth Track Switcher + Result Count */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                className="flex flex-wrap items-center gap-2.5 sm:gap-3"
                role="tablist"
                aria-label="Filter portfolio by growth track"
              >
                {trackTabs.map((tab) => {
                  const isActive = activeTrack === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onChangeTrack(tab.id)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-display font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2",
                        isActive
                          ? "text-canvas bg-cyan border-cyan font-semibold shadow-[0_0_20px_rgba(12,192,253,0.25)]"
                          : "border-white/[0.08] bg-[#08090B]/70 text-secondary-text hover:border-white/[0.20] hover:text-primary-text"
                      )}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-mono text-[11px] font-bold",
                          isActive
                            ? "bg-canvas/15 text-canvas"
                            : "bg-surface text-secondary-text"
                        )}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 font-mono text-xs text-secondary-text shrink-0">
                <span aria-live="polite">
                  Showing {filteredProjects.length} of {projects.length} brands
                </span>
                {isFiltered && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="cursor-pointer rounded-full border border-cyan/40 bg-cyan/10 px-3 py-1 text-xs font-semibold text-cyan transition hover:bg-cyan/20 focus-visible:outline-2 focus-visible:outline-cyan"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: Service Discipline Filter */}
            <div className="border-t border-white/[0.06] pt-4 sm:pt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="font-mono text-[11px] uppercase tracking-widest text-tertiary-text mr-1">
                Discipline:
              </span>
              <div
                className="flex flex-wrap items-center gap-2 sm:gap-2.5"
                aria-label="Filter by service"
              >
                <button
                  type="button"
                  onClick={() => onChangeService("all")}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2",
                    activeService === "all"
                      ? "border-cyan/60 bg-cyan/15 text-cyan font-semibold"
                      : "border-white/[0.08] bg-[#08090B]/60 text-secondary-text hover:border-white/[0.20] hover:text-primary-text"
                  )}
                >
                  All Services
                </button>
                {availableServices.map((service) => {
                  const isSelected = activeService === service;
                  return (
                    <button
                      key={service}
                      type="button"
                      onClick={() =>
                        onChangeService(isSelected ? "all" : service)
                      }
                      className={cn(
                        "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2",
                        isSelected
                          ? "border-cyan/60 bg-cyan/15 text-cyan font-semibold"
                          : "border-white/[0.08] bg-[#08090B]/60 text-secondary-text hover:border-white/[0.20] hover:text-primary-text"
                      )}
                    >
                      {service}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Project Grid or Empty State */}
        {filteredProjects.length > 0 ? (
          <div
            id="portfolioGrid"
            className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredProjects.map((project, idx) => {
              const isGold = project.growthTrack === "jewellery";
              const numLabel = String(idx + 1).padStart(2, "0");
              const badgeCls = isGold
                ? "bg-[#191208]/92 text-amber-300 border-gold/40"
                : "bg-[#09131C]/92 text-cyan border-cyan/40";
              const showLogo =
                Boolean(project.projectLogo?.url) &&
                !failedLogoIds.has(project.id);
              const services = Array.isArray(project.servicesDelivered)
                ? project.servicesDelivered
                    .filter(
                      (service): service is string =>
                        typeof service === "string"
                    )
                    .map((service) => service.trim())
                    .filter(Boolean)
                : [];

              return (
                <TiltCard3D
                  as="article"
                  key={project.id}
                  data-brand-slug={project.slug}
                  isGold={isGold}
                  maxTilt={5.5}
                  className="flex flex-col rounded-3xl p-3.5 sm:p-4"
                >
                  <div
                    className="absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
                    aria-hidden="true"
                  />

                  {/* Recessed 3D Glass Media Showcase Frame */}
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    aria-label={`Inspect scope for ${project.clientName}`}
                    className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0F16] shadow-[inset_0_2px_14px_rgba(0,0,0,0.75),0_8px_20px_-8px_rgba(0,0,0,0.7)] text-left focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2 [transform:translateZ(14px)]"
                  >
                    {showLogo && project.projectLogo ? (
                      <img
                        src={project.projectLogo.url}
                        alt={
                          project.projectLogo.alt || `${project.clientName} logo`
                        }
                        loading="lazy"
                        decoding="async"
                        onError={() => {
                          setFailedLogoIds((prev) => {
                            const next = new Set(prev);
                            next.add(project.id);
                            return next;
                          });
                        }}
                        className="h-full w-full object-cover transition-transform duration-300 will-change-transform group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-surface-elevated to-canvas">
                        <span
                          className={cn(
                            "font-display text-3xl font-bold tracking-tight",
                            isGold ? "text-gold" : "text-cyan"
                          )}
                        >
                          {getBrandInitials(project.clientName)}
                        </span>
                      </div>
                    )}
                    {/* Subtle Centered Vignette harmonizing light logos into dark 3D glass window */}
                    <div
                      className="pointer-events-none absolute inset-0 shadow-[inset_0_0_20px_rgba(8,9,11,0.34)]"
                      aria-hidden="true"
                    />
                    <span
                      className={cn(
                        "absolute left-3 top-3 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider shadow-[0_6px_14px_rgba(0,0,0,0.55)]",
                        badgeCls
                      )}
                    >
                      {project.trackLabel}
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between px-1.5 pt-4 pb-1 [transform:translateZ(18px)]">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
                        <span
                          className={cn(
                            "font-mono text-xl font-bold",
                            isGold ? "text-gold" : "text-cyan"
                          )}
                        >
                          {numLabel}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-secondary-text truncate">
                          {project.clientDomain ||
                            (isGold
                              ? "AI CREATIVE HOUSE"
                              : project.countryMarket.toUpperCase())}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg sm:text-xl font-bold text-primary-text leading-snug">
                          <button
                            type="button"
                            onClick={() => onOpenProject(project)}
                            className="cursor-pointer text-left transition group-hover:text-white focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2 rounded-sm"
                          >
                            {project.clientName}
                          </button>
                        </h3>

                        {project.clientWebsiteUrl && (
                          <a
                            href={project.clientWebsiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 rounded-full border border-white/[0.14] bg-white/[0.04] p-1.5 text-secondary-text shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2"
                            title={
                              project.clientDomain
                                ? `Visit ${project.clientDomain}`
                                : `Visit ${project.clientName} website`
                            }
                            aria-label={`Visit ${project.clientName} website (opens in new tab)`}
                          >
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                      </div>

                      {services.length > 0 && (
                        <div className="pt-2 border-t border-white/[0.08]">
                          <div className="flex flex-wrap gap-1.5">
                            {services.map((service) => (
                              <span
                                key={service}
                                className="rounded-full border border-white/[0.12] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-secondary-text shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] transition-colors group-hover:border-white/[0.22] group-hover:text-primary-text"
                              >
                                {service}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProject(project)}
                      className={cn(
                        "mt-5 flex w-full cursor-pointer items-center justify-between border-t border-white/[0.06] pt-3.5 font-mono text-xs font-semibold uppercase tracking-wider transition focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2 rounded-sm",
                        isGold ? "text-gold" : "text-cyan"
                      )}
                    >
                      <span>Inspect Scope</span>
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </TiltCard3D>
              );
            })}
          </div>
        ) : (
          <div
            id="emptyState"
            className="mt-12 rounded-2xl liquid-glass p-12 text-center"
          >
            <SearchX
              className="mx-auto h-10 w-10 text-tertiary-text"
              aria-hidden="true"
            />
            <h3 className="mt-4 font-display text-lg font-bold text-primary-text">
              No matching brands found
            </h3>
            <p className="mt-1 text-sm text-secondary-text">
              Try clearing your search or switching back to all tracks and
              services.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 cursor-pointer rounded-full bg-cyan px-5 py-2 text-sm font-semibold text-canvas transition hover:bg-cyan-hover focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2"
            >
              Show All {projects.length} Brands
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
