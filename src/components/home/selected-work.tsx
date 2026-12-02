"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import {
  resolveCmsMediaUrl,
  type CmsPageBlockByType,
} from "@/lib/cms";
import { cn } from "@/lib/utils";

type ProjectCategory = "all" | "web" | "ads" | "brand" | "ai";

interface SelectedWorkProps {
  section?: CmsPageBlockByType<"caseShowcase">;
  cmsOrigin?: string;
}

const CATEGORY_LABELS: Record<"web" | "ads" | "brand" | "ai", string> = {
  web: "Web & 3D",
  ads: "Paid Advertising",
  brand: "Brand Identity",
  ai: "AI & Automation",
};

/**
 * Renders verified Selected Work case showcases from CMS.
 * Stays hidden when no verified cases are available.
 */
export const SelectedWork: React.FC<SelectedWorkProps> = ({
  section,
  cmsOrigin = "",
}) => {
  const [activeCategory, setActiveCategory] = React.useState<ProjectCategory>("all");

  const verifiedCases = React.useMemo(
    () => (section?.cases ?? []).filter((item) => Boolean(item.title && item.description)),
    [section]
  );

  const categoryTabs = React.useMemo(() => {
    const counts: Record<"web" | "ads" | "brand" | "ai", number> = {
      web: 0,
      ads: 0,
      brand: 0,
      ai: 0,
    };
    for (const item of verifiedCases) {
      if (item.categoryKey && item.categoryKey in counts) {
        counts[item.categoryKey] += 1;
      }
    }
    const tabs: Array<{ key: ProjectCategory; label: string; count: number }> = [
      { key: "all", label: "All Projects", count: verifiedCases.length },
    ];
    for (const key of ["web", "ads", "brand", "ai"] as const) {
      if (counts[key] > 0) {
        tabs.push({ key, label: CATEGORY_LABELS[key], count: counts[key] });
      }
    }
    return tabs;
  }, [verifiedCases]);

  const filteredCases = React.useMemo(() => {
    if (activeCategory === "all") return verifiedCases;
    return verifiedCases.filter((item) => item.categoryKey === activeCategory);
  }, [activeCategory, verifiedCases]);

  // Do not invent or render unverified case studies when none exist in CMS.
  if (verifiedCases.length === 0) {
    return null;
  }

  const eyebrow =
    section?.eyebrow?.trim() || "SELECTED WORK & DIGITAL EXPERIENCES";
  const sectionTag = section?.sectionTag?.trim() || "03 / PORTFOLIO ARCHIVE";
  const heading = section?.heading?.trim() || "Good ideas deserve exceptional execution.";
  const description =
    section?.description?.trim() ||
    "Verified client work across web engineering, acquisition systems, brand identity, and automation.";
  const ctaLabel = section?.ctaLabel?.trim() || "Discuss Your Project";
  const ctaHref = section?.ctaHref?.trim() || "/contact";

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative z-20 w-full bg-[#08090B] py-12 sm:py-16 lg:py-20 border-t border-border-subtle/50"
    >
      <div className="container-fluid">
        <ScrollReveal>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan shadow-[0_0_8px_#0CC0FD]" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                {eyebrow}
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              {sectionTag}
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal
          direction="up"
          delay={100}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-14 items-end mb-8 sm:mb-10"
        >
          <div className="lg:col-span-8">
            <h2
              id="work-heading"
              className="font-display text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-primary-text leading-[1.08]"
            >
              {heading}
            </h2>
          </div>

          <div className="lg:col-span-4">
            <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
              {description}
            </p>
          </div>
        </ScrollReveal>

        {categoryTabs.length > 2 ? (
          <ScrollReveal direction="up" delay={150} className="mb-8 sm:mb-10">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" role="tablist">
              {categoryTabs.map((tab) => {
                const isActive = activeCategory === tab.key;
                return (
                  <button
                    key={tab.key}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(tab.key)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer whitespace-nowrap border select-none",
                      isActive
                        ? "bg-cyan text-black border-cyan font-bold shadow-[0_0_16px_rgba(12,192,253,0.35)]"
                        : "bg-white/[0.03] border-white/[0.08] text-secondary-text hover:text-white hover:border-white/20"
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded-full font-bold",
                        isActive ? "bg-black/25 text-black" : "bg-white/[0.08] text-tertiary-text"
                      )}
                    >
                      {String(tab.count).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {filteredCases.map((project, idx) => {
            const mediaUrl = resolveCmsMediaUrl(
              project.previewMedia,
              cmsOrigin,
              ""
            );
            const mediaAlt =
              typeof project.previewMedia === "object" &&
              project.previewMedia?.altText
                ? project.previewMedia.altText
                : project.title;
            const numLabel =
              project.number?.trim() || String(idx + 1).padStart(2, "0");

            return (
              <ScrollReveal
                key={project.id || `${project.title}-${idx}`}
                direction="up"
                delay={idx * 100}
                className="h-full"
              >
                <LiquidGlassPanel
                  as="article"
                  variant="interactive"
                  className="h-full p-6 sm:p-8 flex flex-col justify-between group rounded-2xl border border-white/[0.10] hover:border-cyan/40 transition-all duration-300"
                >
                  <div>
                    {mediaUrl ? (
                      <div className="relative w-full h-56 sm:h-64 rounded-xl border border-white/[0.08] overflow-hidden mb-6 group-hover:border-cyan/40 transition-all duration-300 bg-[#0B0E14]">
                        <Image
                          src={mediaUrl}
                          alt={mediaAlt}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08] mb-5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-cyan">
                          {numLabel}
                        </span>
                        {project.categoryLabel ? (
                          <>
                            <span className="w-1 h-1 rounded-full bg-cyan" />
                            <span className="font-mono text-xs uppercase tracking-wider text-secondary-text">
                              {project.categoryLabel}
                            </span>
                          </>
                        ) : null}
                      </div>

                      {project.primaryMetric ? (
                        <div className="px-3 py-1 rounded-full bg-cyan/10 border border-cyan/30 text-cyan font-mono text-xs font-semibold">
                          {project.primaryMetric}
                        </div>
                      ) : null}
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary-text group-hover:text-white transition-colors leading-tight mb-2.5">
                      {project.title}
                    </h3>

                    {project.tagline ? (
                      <p className="font-body text-sm sm:text-[15px] text-cyan/90 font-medium leading-relaxed mb-3">
                        {project.tagline}
                      </p>
                    ) : null}

                    <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed mb-6">
                      {project.description}
                    </p>

                    {project.deliverables && project.deliverables.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-2 mb-6">
                        {project.deliverables.map((pill, pillIdx) => (
                          <span
                            key={pill.id || `${pill.label}-${pillIdx}`}
                            className="rounded-full px-3.5 py-1.5 font-mono text-xs border border-white/[0.08] bg-white/[0.03] text-secondary-text"
                          >
                            {pill.label}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                    <span className="font-mono text-[11px] text-tertiary-text uppercase tracking-wider">
                      {project.badgeText || project.clientArchetype || "Verified Case"}
                    </span>

                    <Link
                      href={project.href || "/contact"}
                      className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan hover:text-white transition-colors group/link"
                    >
                      <span>Explore Service Details</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                    </Link>
                  </div>
                </LiquidGlassPanel>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="mt-10 sm:mt-12 p-6 sm:p-8 rounded-2xl liquid-glass border border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan" />
              <span className="font-mono text-xs uppercase tracking-wider text-primary-text font-bold">
                Client Confidentiality Respected
              </span>
            </div>
            <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed">
              Detailed architecture walkthroughs and client references are shared directly during strategic consultations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan text-black font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-hover transition-all shadow-[0_0_20px_rgba(12,192,253,0.3)]"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-secondary-text hover:text-white hover:border-cyan/40 font-mono text-xs uppercase tracking-wider transition-all"
            >
              <span>Explore All Services</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
