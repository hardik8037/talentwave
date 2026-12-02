"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Compass, Sparkles, Cpu, Layers, ArrowDown } from "lucide-react";
import { LiquidGlassPanel, LiquidGlassBadge } from "@/components/ui/liquid-glass";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { cn } from "@/lib/utils";
import type { CmsPageBlockByType } from "@/lib/cms";

interface AboutHeroProps {
  section?: CmsPageBlockByType<"heroSection">;
}

interface TriadPillar {
  id: "strategy" | "creativity" | "technology";
  title: string;
  tagline: string;
  icon: React.ElementType;
  capabilities: string[];
  color: string;
  glowColor: string;
}

const TRIAD_PILLARS: TriadPillar[] = [
  {
    id: "strategy",
    title: "Strategy",
    tagline: "Commercial intent & market diagnostics",
    icon: Compass,
    capabilities: [
      "Customer Intent Mapping",
      "Channel Economics Audit",
      "Positioning Architecture",
    ],
    color: "text-cyan",
    glowColor: "rgba(12,192,253,0.3)",
  },
  {
    id: "creativity",
    title: "Creativity",
    tagline: "Brand craft & persuasive storytelling",
    icon: Sparkles,
    capabilities: [
      "Distinctive Brand Systems",
      "High-Conversion Copywriting",
      "Editorial Visual Assets",
    ],
    color: "text-[#38BDF8]",
    glowColor: "rgba(56,189,248,0.3)",
  },
  {
    id: "technology",
    title: "Technology",
    tagline: "Modern web engineering & automation",
    icon: Cpu,
    capabilities: [
      "Next.js Flagship Frontends",
      "Sub-Second Core Web Vitals",
      "Autonomous CRM Workflows",
    ],
    color: "text-[#A78BFA]",
    glowColor: "rgba(167,139,250,0.3)",
  },
];

export const AboutHero: React.FC<AboutHeroProps> = ({ section }) => {
  const pillars: TriadPillar[] = React.useMemo(() => {
    const sideItems = section?.sidePanel?.items;
    if (!sideItems || sideItems.length === 0) {
      return TRIAD_PILLARS;
    }
    return TRIAD_PILLARS.map((fallback, idx) => {
      const cmsItem = sideItems[idx];
      if (!cmsItem) return fallback;
      const cmsBullets = (cmsItem.bullets ?? []).map((b) => b.label).filter(Boolean);
      return {
        ...fallback,
        title: cmsItem.title || fallback.title,
        tagline: cmsItem.tagline?.trim() || fallback.tagline,
        capabilities: cmsBullets.length > 0 ? cmsBullets : fallback.capabilities,
      };
    });
  }, [section]);

  const [activePillar, setActivePillar] = React.useState<"strategy" | "creativity" | "technology">("strategy");
  const eyebrow =
    section?.eyebrow?.trim() || "ABOUT TALENTWAVE DIGITAL // CONNECTED GROWTH AGENCY";
  const customHeading = section?.heading?.trim();
  const subheading =
    section?.subheading?.trim() ||
    "Talentwave Digital is a digital marketing agency bringing strategy, creativity and technology together to help businesses build stronger brands, reach the right audiences and grow with purpose.";
  const primaryLabel = section?.primaryCtaLabel?.trim() || "Start a Conversation";
  const primaryHref = section?.primaryCtaHref?.trim() || "/contact";
  const secondaryLabel =
    section?.secondaryCtaLabel?.trim() || "Explore Our Approach";
  const secondaryHref = section?.secondaryCtaHref?.trim() || "#who-we-are";
  const highlights =
    section?.highlights && section.highlights.length > 0
      ? section.highlights.map((h) => h.text).filter(Boolean)
      : [
          "Integrated Single Team",
          "Measurable Growth Outcomes",
          "100% Client Asset Ownership",
        ];
  const sidePanelEyebrow =
    section?.sidePanel?.eyebrow?.trim() || "SYNTHESIS ARCHITECTURE";
  const sidePanelTitle =
    section?.sidePanel?.title?.trim() || "The Triad Convergence";

  return (
    <section
      aria-labelledby="about-hero-heading"
      className="relative w-full min-h-[100dvh] flex flex-col justify-center bg-[#08090B] pt-28 sm:pt-36 pb-12 sm:pb-16 overflow-hidden border-b border-border-subtle/40"
    >
      {/* Background Ambience: Subtle Radial Atmosphere */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] pointer-events-none -z-10 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(12,192,253,0.12) 0%, rgba(59,10,107,0.08) 50%, transparent 80%)",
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
                About Us
              </li>
            </ol>
          </nav>
        </ScrollReveal>

        {/* Hero Grid: 12-Column Editorial Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center">
          {/* Left Column: Monumental Brand Narrative (7 Cols) */}
          <div className="lg:col-span-7">
            <ScrollReveal direction="up" duration={700} delay={100} className="space-y-6 sm:space-y-8">
              {/* Agency Eyebrow Badge */}
              <div className="flex items-center gap-3">
                <LiquidGlassBadge variant="cyan" size="md">
                  <span className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
                  <span>{eyebrow}</span>
                </LiquidGlassBadge>
              </div>

              {/* Monumental Headline */}
              <h1
                id="about-hero-heading"
                className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-[76px] xl:text-[84px] font-bold tracking-tight text-primary-text leading-[1.03]"
              >
                {!customHeading ||
                customHeading === "WE TURN AMBITION INTO digital advantage." ? (
                  <>
                    WE TURN AMBITION INTO{" "}
                    <span className="font-editorial italic font-normal text-cyan block sm:inline">
                      digital advantage
                    </span>
                    .
                  </>
                ) : (
                  customHeading
                )}
              </h1>

              {/* Core Positioning Narrative */}
              <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
                {subheading}
              </p>

              {/* Key Conversion CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2 sm:pt-4">
                <Link href={primaryHref} className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto px-8"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    {primaryLabel}
                  </Button>
                </Link>

                <a href={secondaryHref} className="w-full sm:w-auto">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto px-8"
                  >
                    {secondaryLabel}
                  </Button>
                </a>
              </div>

              {/* Verified Philosophy Micro-Indicators */}
              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-6 text-xs font-mono text-tertiary-text">
                {highlights.map((text) => (
                  <div key={text} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Triad Convergence Visual (5 Cols) */}
          <div className="lg:col-span-5">
            <ScrollReveal direction="up" duration={750} delay={200}>
              <LiquidGlassPanel
                variant="default"
                glow={true}
                intensity="high"
                className="p-6 sm:p-8 space-y-6 rounded-2xl sm:rounded-3xl border border-white/[0.12] bg-[#0A0D12]/90 backdrop-blur-2xl"
              >
                {/* Visual Header */}
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] text-cyan uppercase tracking-widest block">
                      {sidePanelEyebrow}
                    </span>
                    <span className="font-display text-lg font-bold text-primary-text">
                      {sidePanelTitle}
                    </span>
                  </div>
                  <div className="w-8 h-8 rounded-lg border border-cyan/30 bg-[#08090B] flex items-center justify-center text-cyan shadow-[0_0_12px_rgba(12,192,253,0.2)]">
                    <Layers className="w-4 h-4" />
                  </div>
                </div>

                {/* Interactive Node Selector Pills */}
                <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  {pillars.map((pillar) => {
                    const isSelected = activePillar === pillar.id;
                    const IconComponent = pillar.icon;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => setActivePillar(pillar.id)}
                        className={cn(
                          "flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-mono font-medium transition-all duration-200 cursor-pointer text-center",
                          isSelected
                            ? "bg-cyan/15 text-cyan border border-cyan/40 shadow-[0_0_12px_rgba(12,192,253,0.2)]"
                            : "text-secondary-text hover:text-primary-text hover:bg-white/[0.04] border border-transparent"
                        )}
                      >
                        <IconComponent className="w-3.5 h-3.5 shrink-0" />
                        <span>{pillar.title}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Node Detail Card */}
                {(() => {
                  const current = pillars.find((p) => p.id === activePillar) ?? pillars[0];
                  return (
                    <div className="space-y-4 p-5 rounded-xl bg-surface/50 border border-white/[0.06] transition-all duration-200">
                      <div className="space-y-1">
                        <span className="font-mono text-[10px] text-secondary-text uppercase tracking-wider block">
                          Discipline Focus
                        </span>
                        <h3 className="font-display text-base sm:text-lg font-bold text-primary-text">
                          {current.title} Engine
                        </h3>
                        <p className="font-body text-xs text-secondary-text leading-relaxed">
                          {current.tagline}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                        <span className="font-mono text-[10px] text-cyan uppercase tracking-wider block">
                          Verified Deliverables
                        </span>
                        <ul className="space-y-2">
                          {current.capabilities.map((cap, idx) => (
                            <li
                              key={cap}
                              className="flex items-center gap-2.5 text-xs font-mono text-primary-text/90"
                            >
                              <span className="w-4 h-4 rounded-md bg-cyan/10 border border-cyan/25 flex items-center justify-center text-cyan text-[10px] font-bold shrink-0">
                                {idx + 1}
                              </span>
                              <span>{cap}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })()}

                {/* Central Triad Intersection Summary */}
                <div className="p-4 rounded-xl border border-cyan/20 bg-gradient-to-r from-cyan/[0.08] via-transparent to-[#3B0A6B]/[0.12] flex items-center justify-between gap-4 text-xs font-mono">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-secondary-text block">CONVERGENCE OUTPUT</span>
                    <span className="text-primary-text font-semibold">Continuous Business Advantage</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-cyan/20 border border-cyan/40 text-cyan text-[10px] font-bold">
                    SYNCHRONIZED
                  </span>
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          </div>
        </div>

        {/* Subtle Scroll Hint */}
        <div className="hidden md:flex justify-center pt-12 sm:pt-16">
          <a
            href="#who-we-are"
            className="group inline-flex items-center gap-2 text-xs font-mono text-tertiary-text hover:text-cyan transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
            <span>SCROLL TO EXPLORE OUR CONNECTED MODEL</span>
            <ArrowDown className="w-3.5 h-3.5 text-tertiary-text group-hover:translate-y-0.5 group-hover:text-cyan transition-all" />
          </a>
        </div>
      </div>
    </section>
  );
};

