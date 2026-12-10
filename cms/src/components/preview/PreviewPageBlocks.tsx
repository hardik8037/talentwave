"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Cpu,
  Headphones,
  Info,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Monitor,
  Phone,
  Rocket,
  Search,
  SearchX,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from "lucide-react";

import {
  resolvePreviewMediaUrl,
  sanitizePreviewHref,
  type PreviewAeoData,
  type PreviewBlogArticle,
  type PreviewPageBlockByType,
  type PreviewPageSectionBlock,
  type PreviewServiceCategory,
  type PreviewServiceData,
  type PreviewSiteConfig,
} from "@/lib/preview/mappers";
import { PreviewStudioClock } from "./PreviewChrome";
import { PreviewLexicalRenderer } from "./PreviewLexicalRenderer";
import {
  Badge,
  Button,
  LiquidGlassBadge,
  LiquidGlassPanel,
  PreviewSiteLink,
  cn,
  renderSocialGlyph,
} from "./PreviewPrimitives";

const ICON_MAP: Record<string, React.ElementType> = {
  target: Target,
  sparkles: Sparkles,
  "trending-up": TrendingUp,
  compass: Compass,
  monitor: Monitor,
  cpu: Cpu,
  search: Search,
  rocket: Rocket,
  "bar-chart": BarChart3,
  headphones: Headphones,
  "message-circle": MessageCircle,
};

export function PreviewCtaSection({
  section,
  site,
  siteOrigin,
}: {
  section?: PreviewPageBlockByType<"callToAction">;
  site: PreviewSiteConfig;
  siteOrigin: string;
}) {
  const badgeText =
    section?.badgeText?.trim() || "Open for New Client Inquiries";
  const customHeading = section?.heading?.trim();
  const description =
    section?.description?.trim() ||
    "Tell us about your business and what you want to achieve. We'll help you identify the right next steps.";
  const primaryLabel = section?.buttonLabel?.trim() || "Start a Project";
  const primaryHref = section?.buttonHref?.trim() || "/contact";
  const secondaryLabel =
    section?.secondaryButtonLabel?.trim() || "Talk to Our Team";
  const secondaryHref =
    section?.secondaryButtonHref?.trim() || site.contact.consultationUrl;
  const showContactMeta = section?.showContactMeta !== false;

  return (
    <section
      id="project-enquiry"
      aria-labelledby="cta-heading"
      className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/60 overflow-hidden"
    >
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-80 bg-[radial-gradient(ellipse_at_bottom,rgba(12,192,253,0.12)_0%,rgba(6,68,95,0.05)_45%,transparent_75%)] pointer-events-none"
        aria-hidden="true"
      />
      <div className="container-fluid relative z-10">
        <LiquidGlassPanel
          variant="premium"
          glow={true}
          intensity="medium"
          className="max-w-4xl mx-auto p-6 sm:p-10 lg:p-12 text-center space-y-5 sm:space-y-6 rounded-2xl sm:rounded-3xl"
        >
          <div>
            <LiquidGlassBadge variant="cyan" size="md">
              <span className="w-2 h-2 rounded-full bg-cyan animate-pulse inline-block" />
              <span>{badgeText}</span>
            </LiquidGlassBadge>
          </div>
          <h2
            id="cta-heading"
            className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.05]"
          >
            {!customHeading ||
            customHeading === "Let's talk about growing your business." ? (
              <>
                Let&apos;s talk about{" "}
                <span className="font-editorial italic font-normal text-cyan">
                  growing your business
                </span>
                .
              </>
            ) : (
              customHeading
            )}
          </h2>
          <p className="font-body text-secondary-text text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 sm:pt-4">
            <PreviewSiteLink
              href={primaryHref}
              siteOrigin={siteOrigin}
              className="w-full sm:w-auto"
            >
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto px-8"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {primaryLabel}
              </Button>
            </PreviewSiteLink>
            <PreviewSiteLink
              href={secondaryHref}
              siteOrigin={siteOrigin}
              className="w-full sm:w-auto"
            >
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto px-8"
                leftIcon={<MessageSquare className="w-4 h-4 text-cyan" />}
              >
                {secondaryLabel}
              </Button>
            </PreviewSiteLink>
          </div>

          {showContactMeta ? (
            <div className="pt-6 sm:pt-8 border-t border-white/[0.08] flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs font-mono text-secondary-text">
              <a
                href={`mailto:${site.contact.email}`}
                className="inline-flex items-center gap-2 hover:text-cyan transition-colors"
              >
                <Mail className="w-4 h-4 text-cyan" />
                <span>{site.contact.email}</span>
              </a>
              <div className="inline-flex items-center gap-2 text-tertiary-text">
                <Clock className="w-4 h-4 text-secondary-text" />
                <span>Response within 24 hours</span>
              </div>
            </div>
          ) : null}
        </LiquidGlassPanel>
      </div>
    </section>
  );
}

export function PreviewServicesPillars({
  section,
  siteOrigin,
}: {
  section?: PreviewPageBlockByType<"featureGrid">;
  siteOrigin: string;
}) {
  const items = section?.items ?? [];
  const [activeIndex, setActiveIndex] = React.useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));
  const current = items[safeIndex];

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      id="services-overview"
      aria-labelledby="services-heading"
      className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/50 overflow-hidden"
    >
      <div className="container-fluid space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-cyan" />
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
              {section?.eyebrow?.trim() || "WHAT WE DO // INTEGRATED PRACTICES"}
            </span>
          </div>
          <span className="font-mono text-xs text-tertiary-text tracking-widest">
            {section?.sectionTag?.trim() || "02 / SERVICES"}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-8">
            <h2
              id="services-heading"
              className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
            >
              {section?.sectionTitle || "Services engineered to compound."}
            </h2>
          </div>
          {section?.sectionDescription ? (
            <div className="lg:col-span-4 space-y-3">
              <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                {section.sectionDescription}
              </p>
              {section.primaryLinkLabel ? (
                <PreviewSiteLink
                  href={section.primaryLinkHref || "/services"}
                  siteOrigin={siteOrigin}
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan hover:underline uppercase tracking-wider"
                >
                  <span>{section.primaryLinkLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </PreviewSiteLink>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-5 space-y-3">
            {items.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={`${item.title}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "w-full text-left p-5 rounded-2xl border transition-all cursor-pointer",
                    isSelected
                      ? "liquid-glass-cyan border-cyan/50"
                      : "bg-surface/40 border-white/[0.08] hover:border-white/[0.18]",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-cyan block mb-1">
                        {item.stepLabel || String(idx + 1).padStart(2, "0")}
                        {item.tag ? ` // ${item.tag}` : ""}
                      </span>
                      <span className="font-display text-lg font-bold text-primary-text">
                        {item.title}
                      </span>
                    </div>
                    <ChevronRight
                      className={cn(
                        "w-4 h-4 transition-transform",
                        isSelected
                          ? "text-cyan translate-x-0.5"
                          : "text-tertiary-text",
                      )}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {current ? (
            <div className="lg:col-span-7">
              <LiquidGlassPanel
                variant="default"
                glow={true}
                intensity="medium"
                className="p-7 sm:p-10 space-y-6"
              >
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div>
                    <span className="font-mono text-xs text-cyan uppercase tracking-wider block">
                      {current.tag || "PRACTICE MODULE"}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary-text mt-1">
                      {current.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (prev) => (prev - 1 + items.length) % items.length,
                        )
                      }
                      aria-label="Previous practice"
                      className="p-2 rounded-lg border border-white/[0.08] text-secondary-text hover:text-cyan cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev + 1) % items.length)
                      }
                      aria-label="Next practice"
                      className="p-2 rounded-lg border border-white/[0.08] text-secondary-text hover:text-cyan cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="font-body text-secondary-text text-base leading-relaxed">
                  {current.description}
                </p>

                {current.highlights && current.highlights.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {current.highlights.map((hl, i) => (
                      <div
                        key={`${hl.label}-${i}`}
                        className="flex items-center gap-2.5 p-3 rounded-xl bg-[#08090B]/50 border border-white/[0.06] font-mono text-xs text-primary-text"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan shrink-0" />
                        <span>{hl.label}</span>
                      </div>
                    ))}
                  </div>
                ) : null}

                {current.businessImpact ? (
                  <div className="pt-4 border-t border-white/[0.08]">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-tertiary-text block mb-1">
                      Commercial Impact
                    </span>
                    <p className="font-body text-sm text-cyan/90">
                      {current.businessImpact}
                    </p>
                  </div>
                ) : null}

                {current.href ? (
                  <PreviewSiteLink
                    href={current.href}
                    siteOrigin={siteOrigin}
                    className="inline-flex items-center gap-2 font-mono text-xs text-cyan hover:underline uppercase tracking-wider"
                  >
                    <span>Explore {current.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </PreviewSiteLink>
                ) : null}
              </LiquidGlassPanel>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function PreviewSelectedWork({
  section,
  siteOrigin,
  cmsOrigin,
}: {
  section?: PreviewPageBlockByType<"caseShowcase">;
  siteOrigin: string;
  cmsOrigin: string;
}) {
  const [activeCategory, setActiveCategory] = React.useState<string>("all");
  const verifiedCases = (section?.cases ?? []).filter(
    (item) => Boolean(item.title && item.description),
  );
  if (verifiedCases.length === 0) {
    return null;
  }
  const filtered =
    activeCategory === "all"
      ? verifiedCases
      : verifiedCases.filter((item) => item.categoryKey === activeCategory);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative z-20 w-full bg-[#08090B] py-12 sm:py-16 lg:py-20 border-t border-border-subtle/50"
    >
      <div className="container-fluid space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-cyan" />
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
              {section?.eyebrow?.trim() || "SELECTED WORK & DIGITAL EXPERIENCES"}
            </span>
          </div>
          <span className="font-mono text-xs text-tertiary-text tracking-widest">
            {section?.sectionTag?.trim() || "03 / PORTFOLIO ARCHIVE"}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <h2
            id="work-heading"
            className="lg:col-span-8 font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
          >
            {section?.heading || "Good ideas deserve exceptional execution."}
          </h2>
          {section?.description ? (
            <p className="lg:col-span-4 font-body text-secondary-text text-base sm:text-lg leading-relaxed">
              {section.description}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {["all", "web", "ads", "brand", "ai"].map((key) => {
            const count =
              key === "all"
                ? verifiedCases.length
                : verifiedCases.filter((c) => c.categoryKey === key).length;
            if (key !== "all" && count === 0) return null;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveCategory(key)}
                className={cn(
                  "px-4 py-2 rounded-full font-mono text-xs border transition-colors cursor-pointer",
                  activeCategory === key
                    ? "bg-cyan/15 border-cyan text-cyan font-semibold"
                    : "bg-surface/50 border-white/[0.08] text-secondary-text hover:text-primary-text",
                )}
              >
                {key === "all" ? "All Projects" : key.toUpperCase()} ({count})
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {filtered.map((item, idx) => {
            const previewImg = resolvePreviewMediaUrl(
              item.previewMedia,
              cmsOrigin,
              "",
            );
            return (
              <LiquidGlassPanel
                key={`${item.title}-${idx}`}
                variant="interactive"
                className="p-6 sm:p-8 space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {previewImg ? (
                    <div className="aspect-16/9 rounded-xl overflow-hidden border border-white/[0.08]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewImg}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between text-xs font-mono text-cyan">
                    <span>{item.categoryLabel || item.categoryKey || "CASE"}</span>
                    <span>{item.number || String(idx + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-primary-text">
                    {item.title}
                  </h3>
                  <p className="font-body text-sm text-secondary-text leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {item.primaryMetric ? (
                      <Badge variant="cyan" size="sm">
                        {item.primaryMetric}
                      </Badge>
                    ) : null}
                    {item.secondaryMetric ? (
                      <Badge variant="default" size="sm">
                        {item.secondaryMetric}
                      </Badge>
                    ) : null}
                  </div>
                  {item.href ? (
                    <PreviewSiteLink
                      href={item.href}
                      siteOrigin={siteOrigin}
                      className="font-mono text-xs text-cyan hover:underline inline-flex items-center gap-1"
                    >
                      <span>View Case</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </PreviewSiteLink>
                  ) : null}
                </div>
              </LiquidGlassPanel>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function PreviewAboutInteractiveSections({
  heroSection,
  whoWeAreSection,
  philosophySection,
  processSection,
  differenceSection,
  ctaSection,
  site,
  siteOrigin,
}: {
  heroSection?: PreviewPageBlockByType<"heroSection">;
  whoWeAreSection?: PreviewPageBlockByType<"featureGrid">;
  philosophySection?: PreviewPageBlockByType<"principleRows">;
  processSection?: PreviewPageBlockByType<"processSteps">;
  differenceSection?: PreviewPageBlockByType<"comparisonTable">;
  ctaSection?: PreviewPageBlockByType<"callToAction">;
  site: PreviewSiteConfig;
  siteOrigin: string;
}) {
  const [activePillarIdx, setActivePillarIdx] = React.useState(0);
  const [selectedDisciplineIdx, setSelectedDisciplineIdx] = React.useState(0);
  const [activeStageIdx, setActiveStageIdx] = React.useState(0);

  const sideItems = heroSection?.sidePanel?.items ?? [];
  const heroHighlights = (heroSection?.highlights ?? [])
    .map((h) => h.text)
    .filter(Boolean);
  const safePillarIdx = Math.min(activePillarIdx, Math.max(0, sideItems.length - 1));
  const activeSideItem = sideItems[safePillarIdx];

  const disciplines = whoWeAreSection?.items ?? [];
  const safeDisciplineIdx = Math.min(
    selectedDisciplineIdx,
    Math.max(0, disciplines.length - 1),
  );
  const activeDiscipline = disciplines[safeDisciplineIdx];

  const processSteps = processSection?.steps ?? [];
  const safeStageIdx = Math.min(activeStageIdx, Math.max(0, processSteps.length - 1));
  const activeProcessStep = processSteps[safeStageIdx];

  const philosophies = philosophySection?.items ?? [];
  const comparisonRows = differenceSection?.rows ?? [];

  return (
    <>
      {/* SECTION 01 — ABOUT HERO */}
      <section
        aria-labelledby="about-hero-heading"
        className="relative w-full min-h-[90dvh] flex flex-col justify-center bg-[#08090B] pt-20 sm:pt-28 pb-12 sm:pb-16 overflow-hidden border-b border-border-subtle/40"
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] pointer-events-none -z-10 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(12,192,253,0.12) 0%, rgba(59,10,107,0.06) 50%, transparent 80%)",
          }}
          aria-hidden="true"
        />
        <div className="container-fluid relative z-10">
          <nav aria-label="Breadcrumb" className="mb-5 sm:mb-6">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-xs text-secondary-text">
              <li>
                <PreviewSiteLink
                  href="/"
                  siteOrigin={siteOrigin}
                  className="hover:text-cyan transition-colors"
                >
                  Home
                </PreviewSiteLink>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
              </li>
              <li className="text-cyan font-medium" aria-current="page">
                About
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
            <div className="lg:col-span-7 space-y-5">
              <LiquidGlassBadge variant="cyan" size="sm">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
                <span>
                  {heroSection?.eyebrow?.trim() ||
                    "ABOUT TALENTWAVE DIGITAL // CONNECTED GROWTH AGENCY"}
                </span>
              </LiquidGlassBadge>

              <h1
                id="about-hero-heading"
                className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-primary-text leading-[1.03]"
              >
                {heroSection?.heading ||
                  "Connected digital growth engineered under one roof."}
              </h1>

              <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
                {heroSection?.subheading ||
                  "Talentwave Digital brings strategy, creativity and technology together to help businesses build stronger brands and grow with purpose."}
              </p>

              {heroHighlights.length > 0 ? (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {heroHighlights.map((text) => (
                    <span
                      key={text}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] font-mono text-xs text-primary-text"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan shrink-0" />
                      <span>{text}</span>
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-col sm:flex-row gap-4 pt-3">
                <PreviewSiteLink
                  href={heroSection?.primaryCtaHref || "/contact"}
                  siteOrigin={siteOrigin}
                >
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    {heroSection?.primaryCtaLabel || "Start a Conversation"}
                  </Button>
                </PreviewSiteLink>
                <a href={heroSection?.secondaryCtaHref || "#who-we-are"}>
                  <Button
                    variant="secondary"
                    size="lg"
                    rightIcon={<ArrowDown className="w-4 h-4" />}
                  >
                    {heroSection?.secondaryCtaLabel || "Explore Our Approach"}
                  </Button>
                </a>
              </div>
            </div>

            {sideItems.length > 0 ? (
              <div className="lg:col-span-5">
                <LiquidGlassPanel
                  variant="default"
                  glow={true}
                  intensity="medium"
                  className="p-6 sm:p-8 space-y-6"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-cyan block">
                        {heroSection?.sidePanel?.eyebrow ||
                          "SYNTHESIS ARCHITECTURE"}
                      </span>
                      <h2 className="font-display text-xl font-bold text-primary-text">
                        {heroSection?.sidePanel?.title ||
                          "The Triad Convergence"}
                      </h2>
                    </div>
                    <Layers className="w-5 h-5 text-cyan" />
                  </div>

                  <div className="flex gap-2">
                    {sideItems.map((item, idx) => (
                      <button
                        key={`${item.title}-${idx}`}
                        type="button"
                        onClick={() => setActivePillarIdx(idx)}
                        className={cn(
                          "px-3 py-1.5 rounded-full font-mono text-xs border transition-colors cursor-pointer",
                          activePillarIdx === idx
                            ? "bg-cyan/15 border-cyan text-cyan font-semibold"
                            : "bg-surface/50 border-white/[0.08] text-secondary-text hover:text-primary-text",
                        )}
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>

                  {activeSideItem ? (
                    <div className="space-y-4">
                      {activeSideItem.tagline ? (
                        <p className="font-body text-sm text-secondary-text leading-relaxed">
                          {activeSideItem.tagline}
                        </p>
                      ) : null}
                      {activeSideItem.bullets &&
                      activeSideItem.bullets.length > 0 ? (
                        <ul className="space-y-2">
                          {activeSideItem.bullets.map((b, i) => (
                            <li
                              key={`${b.label}-${i}`}
                              className="flex items-center gap-2.5 font-mono text-xs text-primary-text"
                            >
                              <Check className="w-3.5 h-3.5 text-cyan shrink-0" />
                              <span>{b.label}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ) : null}
                </LiquidGlassPanel>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* SECTION 02 — WHO WE ARE */}
      {disciplines.length > 0 ? (
        <section
          id="who-we-are"
          aria-labelledby="who-we-are-heading"
          className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40 overflow-hidden"
        >
          <div className="container-fluid space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {whoWeAreSection?.eyebrow ||
                    "WHO WE ARE // CONNECTED GROWTH ARCHITECTURE"}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                {whoWeAreSection?.sectionTag || "02 / THE APPROACH"}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <h2
                id="who-we-are-heading"
                className="lg:col-span-8 font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-text"
              >
                {whoWeAreSection?.sectionTitle}
              </h2>
              {whoWeAreSection?.sectionDescription ? (
                <p className="lg:col-span-4 font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                  {whoWeAreSection.sectionDescription}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-3">
                {disciplines.map((d, idx) => (
                  <button
                    key={`${d.title}-${idx}`}
                    type="button"
                    onClick={() => setSelectedDisciplineIdx(idx)}
                    className={cn(
                      "w-full text-left p-5 rounded-2xl border transition-all cursor-pointer",
                      selectedDisciplineIdx === idx
                        ? "liquid-glass-cyan border-cyan/50"
                        : "bg-surface/40 border-white/[0.08] hover:border-white/[0.18]",
                    )}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-wider text-cyan block">
                      {d.stepLabel || String(idx + 1).padStart(2, "0")}{" "}
                      {d.role ? `// ${d.role}` : ""}
                    </span>
                    <span className="font-display text-lg font-bold text-primary-text block mt-1">
                      {d.title}
                    </span>
                  </button>
                ))}
              </div>

              {activeDiscipline ? (
                <div className="lg:col-span-7">
                  <LiquidGlassPanel
                    variant="default"
                    glow={true}
                    className="p-8 space-y-6"
                  >
                    <div className="space-y-2 border-b border-white/[0.08] pb-4">
                      <span className="font-mono text-xs text-cyan uppercase tracking-wider">
                        {activeDiscipline.role || activeDiscipline.tag}
                      </span>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary-text">
                        {activeDiscipline.title}
                      </h3>
                      <p className="font-body text-secondary-text leading-relaxed">
                        {activeDiscipline.description}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                      {activeDiscipline.inputsFrom ? (
                        <div className="p-4 rounded-xl bg-[#08090B]/50 border border-white/[0.06] space-y-1">
                          <span className="text-tertiary-text uppercase block">
                            Inputs From
                          </span>
                          <span className="text-primary-text">
                            {activeDiscipline.inputsFrom}
                          </span>
                        </div>
                      ) : null}
                      {activeDiscipline.compoundsWith ? (
                        <div className="p-4 rounded-xl bg-[#08090B]/50 border border-white/[0.06] space-y-1">
                          <span className="text-tertiary-text uppercase block">
                            Compounds With
                          </span>
                          <span className="text-primary-text">
                            {activeDiscipline.compoundsWith}
                          </span>
                        </div>
                      ) : null}
                    </div>
                    {activeDiscipline.businessImpact ? (
                      <div className="pt-2 font-body text-sm text-cyan/90">
                        {activeDiscipline.businessImpact}
                      </div>
                    ) : null}
                  </LiquidGlassPanel>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 03 — PHILOSOPHY */}
      {philosophies.length > 0 ? (
        <section
          id="philosophy"
          aria-labelledby="philosophy-heading"
          className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40"
        >
          <div className="container-fluid space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {philosophySection?.eyebrow ||
                    "OUR PHILOSOPHY // 5 FOUNDATIONAL PRINCIPLES"}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                {philosophySection?.sectionTag || "03 / PRINCIPLES"}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <h2
                id="philosophy-heading"
                className="lg:col-span-8 font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-text"
              >
                {philosophySection?.heading}
              </h2>
              {philosophySection?.description ? (
                <p className="lg:col-span-4 font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                  {philosophySection.description}
                </p>
              ) : null}
            </div>

            <div className="space-y-4">
              {philosophies.map((item, idx) => (
                <LiquidGlassPanel
                  key={`${item.title}-${idx}`}
                  variant="default"
                  className="p-6 sm:p-8"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-2 font-mono text-2xl font-bold text-cyan">
                      {item.stepLabel || String(idx + 1).padStart(2, "0")}
                    </div>
                    <div className="lg:col-span-4 space-y-2">
                      {item.tag ? (
                        <span className="font-mono text-[10px] uppercase tracking-wider text-cyan block">
                          {item.tag}
                        </span>
                      ) : null}
                      <h3 className="font-display text-xl font-bold text-primary-text">
                        {item.title}
                      </h3>
                    </div>
                    <div className="lg:col-span-6 space-y-2">
                      <p className="font-body text-sm sm:text-base text-secondary-text leading-relaxed">
                        {item.description}
                      </p>
                      {item.statement ? (
                        <p className="font-mono text-xs text-cyan/80">
                          {item.statement}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 04 — HOW WE WORK */}
      {processSteps.length > 0 ? (
        <section
          id="how-we-work"
          aria-labelledby="about-process-heading"
          className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40"
        >
          <div className="container-fluid space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {processSection?.eyebrow ||
                    "HOW WE WORK // 4-STAGE DELIVERY SYSTEM"}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                {processSection?.sectionTag || "04 / METHODOLOGY"}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <h2
                id="about-process-heading"
                className="lg:col-span-8 font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-text"
              >
                {processSection?.sectionTitle}
              </h2>
              {processSection?.sectionDescription ? (
                <p className="lg:col-span-4 font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                  {processSection.sectionDescription}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-3">
              {processSteps.map((step, idx) => (
                <button
                  key={`${step.title}-${idx}`}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  className={cn(
                    "px-5 py-2.5 rounded-full font-mono text-xs border transition-colors cursor-pointer",
                    activeStageIdx === idx
                      ? "bg-cyan/15 border-cyan text-cyan font-semibold"
                      : "bg-surface/50 border-white/[0.08] text-secondary-text hover:text-primary-text",
                  )}
                >
                  {step.stepLabel || String(idx + 1).padStart(2, "0")}{" "}
                  {step.title}
                </button>
              ))}
            </div>

            {activeProcessStep ? (
              <LiquidGlassPanel
                variant="default"
                glow={true}
                className="p-8 sm:p-10 space-y-6"
              >
                <div className="space-y-2">
                  <span className="font-mono text-xs text-cyan uppercase tracking-wider">
                    Stage{" "}
                    {activeProcessStep.stepLabel ||
                      String(activeStageIdx + 1).padStart(2, "0")}{" "}
                    · {activeProcessStep.title}
                  </span>
                  {activeProcessStep.tagline ? (
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary-text">
                      {activeProcessStep.tagline}
                    </h3>
                  ) : null}
                  <p className="font-body text-secondary-text leading-relaxed">
                    {activeProcessStep.description}
                  </p>
                </div>

                {activeProcessStep.focusItems &&
                activeProcessStep.focusItems.length > 0 ? (
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-white/[0.08]">
                    {activeProcessStep.focusItems.map((fi, i) => (
                      <li
                        key={`${fi.item}-${i}`}
                        className="flex items-start gap-2.5 font-mono text-xs text-primary-text"
                      >
                        <CheckCircle2 className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                        <span>{fi.item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {activeProcessStep.deliverable ? (
                  <div className="pt-4 border-t border-white/[0.08] text-xs font-mono">
                    <span className="text-tertiary-text uppercase mr-2">
                      Primary Deliverable:
                    </span>
                    <span className="text-cyan">
                      {activeProcessStep.deliverable}
                    </span>
                  </div>
                ) : null}
              </LiquidGlassPanel>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* SECTION 05 — DIFFERENCE COMPARISON */}
      {comparisonRows.length > 0 ? (
        <section
          id="difference"
          aria-labelledby="difference-heading"
          className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40"
        >
          <div className="container-fluid space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {differenceSection?.eyebrow ||
                    "WHAT SETS US APART // ARCHITECTURAL COMPARISON"}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                {differenceSection?.sectionTag || "05 / ADVANTAGE"}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <h2
                id="difference-heading"
                className="lg:col-span-8 font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-text"
              >
                {differenceSection?.heading}
              </h2>
              {differenceSection?.description ? (
                <p className="lg:col-span-4 font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                  {differenceSection.description}
                </p>
              ) : null}
            </div>

            <LiquidGlassPanel
              variant="premium"
              glow={true}
              intensity="low"
              className="rounded-2xl sm:rounded-3xl border border-white/[0.1] bg-[#0A0D12]/90 overflow-hidden"
            >
              <div className="hidden md:grid grid-cols-12 gap-6 px-8 py-5 border-b border-white/[0.08] font-mono text-xs uppercase tracking-wider">
                <div className="col-span-4 text-tertiary-text">Dimension</div>
                <div className="col-span-4 text-cyan flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5" />
                  <span>
                    {differenceSection?.leftColumnLabel ||
                      "Talentwave Digital Connected Model"}
                  </span>
                </div>
                <div className="col-span-4 text-secondary-text">
                  {differenceSection?.rightColumnLabel ||
                    "Traditional Agency Silos"}
                </div>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {comparisonRows.map((row, idx) => (
                  <div
                    key={`${row.title}-${idx}`}
                    className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:px-8"
                  >
                    <div className="md:col-span-4 font-display font-bold text-primary-text text-lg">
                      {row.title}
                    </div>
                    <div className="md:col-span-4 flex items-start gap-2.5 text-sm text-primary-text/90">
                      <Check className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                      <span>{row.connectedApproach}</span>
                    </div>
                    <div className="md:col-span-4 flex items-start gap-2.5 text-sm text-secondary-text">
                      <X className="w-4 h-4 text-tertiary-text shrink-0 mt-0.5" />
                      <span>{row.traditionalAgency}</span>
                    </div>
                  </div>
                ))}
              </div>
            </LiquidGlassPanel>
          </div>
        </section>
      ) : null}

      {/* SECTION 06 — CTA */}
      <PreviewCtaSection
        section={ctaSection}
        site={site}
        siteOrigin={siteOrigin}
      />
    </>
  );
}

export function PreviewBlogOverviewBlocks({
  heroSection,
  newsletterSection,
  publishedArticles,
  categoryLabels,
  siteOrigin,
}: {
  heroSection?: PreviewPageBlockByType<"heroSection">;
  newsletterSection?: PreviewPageBlockByType<"newsletterSection">;
  publishedArticles: PreviewBlogArticle[];
  categoryLabels: string[];
  siteOrigin: string;
}) {
  const [selectedCategory, setSelectedCategory] =
    React.useState("All Articles");
  const featuredArticle =
    publishedArticles.find((a) => a.featured) ?? publishedArticles[0];
  const filteredArticles =
    selectedCategory === "All Articles"
      ? publishedArticles
      : publishedArticles.filter((a) => a.category === selectedCategory);
  const highlights = (heroSection?.highlights ?? [])
    .map((h) => h.text)
    .filter(Boolean);

  return (
    <>
      <section
        aria-labelledby="blog-hero-heading"
        className="relative w-full bg-[#08090B] pt-20 sm:pt-28 pb-12 sm:pb-16 overflow-hidden border-b border-border-subtle/40"
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[550px] pointer-events-none -z-10 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(12,192,253,0.12) 0%, rgba(59,10,107,0.06) 50%, transparent 80%)",
          }}
          aria-hidden="true"
        />
        <div className="container-fluid relative z-10">
          <nav aria-label="Breadcrumb" className="mb-6 sm:mb-8">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-xs text-secondary-text">
              <li>
                <PreviewSiteLink
                  href="/"
                  siteOrigin={siteOrigin}
                  className="hover:text-cyan transition-colors"
                >
                  Home
                </PreviewSiteLink>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
              </li>
              <li className="text-cyan font-medium" aria-current="page">
                Blog
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8 space-y-5">
              <LiquidGlassBadge variant="cyan" size="sm">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
                <span>
                  {heroSection?.eyebrow?.trim() ||
                    "INSIGHTS & JOURNAL // TALENTWAVE DIGITAL"}
                </span>
              </LiquidGlassBadge>

              <h1
                id="blog-hero-heading"
                className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-bold tracking-tight text-primary-text leading-[1.03]"
              >
                {heroSection?.heading?.trim() ||
                  "IDEAS THAT MOVE brands FORWARD."}
              </h1>

              <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
                {heroSection?.subheading?.trim() ||
                  "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth."}
              </p>
            </div>

            <div className="lg:col-span-4">
              <LiquidGlassPanel variant="default" className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-cyan font-mono text-xs uppercase tracking-wider font-semibold">
                  <BookOpen className="w-4 h-4" />
                  <span>
                    {heroSection?.sidePanel?.title?.trim() ||
                      "Editorial Standards"}
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {(highlights.length > 0
                    ? highlights
                    : [
                        "Substantive Technical Guides",
                        "Bi-Weekly Practical Dispatches",
                        "Zero Sponsored Content or Fluff",
                      ]
                  ).map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 font-mono text-xs text-primary-text"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </LiquidGlassPanel>
            </div>
          </div>
        </div>
      </section>

      {featuredArticle ? (
        <section
          aria-labelledby="featured-article-heading"
          className="w-full py-12 sm:py-16"
        >
          <div className="container-fluid">
            <div className="flex items-center gap-2 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
              <span className="font-mono text-xs text-cyan uppercase tracking-wider font-semibold">
                FEATURED PERSPECTIVE
              </span>
            </div>

            <LiquidGlassPanel
              variant="default"
              glow={true}
              intensity="medium"
              className="p-6 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-6 overflow-hidden rounded-xl border border-white/[0.08]">
                  <PreviewSiteLink
                    href={`/blog/${featuredArticle.slug}`}
                    siteOrigin={siteOrigin}
                    className="block relative aspect-16/10 w-full overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={featuredArticle.coverImage}
                      alt={featuredArticle.coverImageAlt}
                      className="w-full h-full object-cover"
                    />
                  </PreviewSiteLink>
                </div>

                <div className="lg:col-span-6 space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <LiquidGlassBadge variant="cyan" size="sm">
                      {featuredArticle.category}
                    </LiquidGlassBadge>
                    <span className="flex items-center gap-1.5 text-xs font-mono text-secondary-text">
                      <Clock className="w-3.5 h-3.5 text-tertiary-text" />
                      <span>{featuredArticle.readingTime}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-mono text-secondary-text">
                      <Calendar className="w-3.5 h-3.5 text-tertiary-text" />
                      <span>{featuredArticle.publishedAtFormatted}</span>
                    </span>
                  </div>
                  <h2
                    id="featured-article-heading"
                    className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-text"
                  >
                    {featuredArticle.title}
                  </h2>
                  <p className="font-body text-secondary-text text-sm sm:text-base line-clamp-3">
                    {featuredArticle.excerpt}
                  </p>
                  <PreviewSiteLink
                    href={`/blog/${featuredArticle.slug}`}
                    siteOrigin={siteOrigin}
                    className="inline-flex items-center gap-2 font-mono text-xs text-cyan hover:underline"
                  >
                    <span>Read Full Perspective</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </PreviewSiteLink>
                </div>
              </div>
            </LiquidGlassPanel>
          </div>
        </section>
      ) : null}

      <section
        aria-labelledby="all-articles-heading"
        className="w-full py-10 sm:py-16"
      >
        <div className="container-fluid space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs text-cyan uppercase tracking-wider font-semibold block mb-2">
                CURATED INDEX
              </span>
              <h2
                id="all-articles-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-primary-text"
              >
                Explore All Perspectives
              </h2>
            </div>
            <div className="text-xs font-mono text-secondary-text">
              Showing{" "}
              <span className="text-cyan font-bold">
                {filteredArticles.length}
              </span>{" "}
              of{" "}
              <span className="text-primary-text font-bold">
                {publishedArticles.length}
              </span>{" "}
              articles
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {categoryLabels.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-4 py-2 rounded-full font-mono text-xs border transition-colors cursor-pointer",
                  selectedCategory === cat
                    ? "bg-cyan/15 border-cyan text-cyan font-semibold"
                    : "bg-surface/50 border-white/[0.08] text-secondary-text hover:text-primary-text",
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredArticles.length === 0 ? (
            <div className="p-12 rounded-2xl bg-surface/30 border border-white/[0.06] text-center max-w-xl mx-auto space-y-3">
              <SearchX className="w-8 h-8 text-cyan mx-auto" />
              <h3 className="font-display text-lg font-bold text-primary-text">
                No Published Articles in {selectedCategory}
              </h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredArticles.map((art) => (
                <article
                  key={art.slug}
                  className="rounded-2xl bg-surface/40 border border-white/[0.06] hover:border-cyan/35 transition-all overflow-hidden flex flex-col justify-between p-6 space-y-4"
                >
                  <div className="space-y-4">
                    <div className="aspect-16/10 rounded-xl overflow-hidden border border-white/[0.08]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={art.coverImage}
                        alt={art.coverImageAlt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono text-cyan">
                      <span>{art.category}</span>
                      <span className="text-tertiary-text">{art.readingTime}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-primary-text">
                      {art.title}
                    </h3>
                    <p className="font-body text-sm text-secondary-text line-clamp-2">
                      {art.excerpt}
                    </p>
                  </div>
                  <PreviewSiteLink
                    href={`/blog/${art.slug}`}
                    siteOrigin={siteOrigin}
                    className="font-mono text-xs text-cyan hover:underline inline-flex items-center gap-1 pt-2 border-t border-white/[0.06]"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </PreviewSiteLink>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="newsletter-heading"
        className="w-full py-16 sm:py-24 border-t border-border-subtle/40 overflow-hidden"
      >
        <div className="container-fluid">
          <LiquidGlassPanel
            variant="premium"
            glow={true}
            intensity="high"
            className="p-8 sm:p-12 lg:p-16 text-center space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan/10 border border-cyan/25 text-cyan font-mono text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {newsletterSection?.badgeText?.trim() ||
                  "EDITORIAL DISPATCHES // BI-WEEKLY"}
              </span>
            </div>
            <h2
              id="newsletter-heading"
              className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-primary-text"
            >
              {newsletterSection?.heading?.trim() ||
                "GOOD IDEAS DESERVE YOUR inbox."}
            </h2>
            <p className="font-body text-secondary-text text-base sm:text-lg max-w-xl mx-auto">
              {newsletterSection?.description?.trim() ||
                "Get useful perspectives on digital marketing, technology and creative growth."}
            </p>
            <div className="max-w-lg mx-auto space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  disabled
                  readOnly
                  value=""
                  placeholder={
                    newsletterSection?.emailPlaceholder?.trim() ||
                    "Newsletter subscriptions launching soon"
                  }
                  aria-label="Work Email Address (Inactive)"
                  className="w-full px-4 py-3 rounded-xl bg-surface/50 border border-white/[0.08] text-tertiary-text text-sm cursor-not-allowed opacity-75"
                />
                <span className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-surface border border-white/[0.08] text-xs font-mono text-secondary-text shrink-0">
                  {newsletterSection?.submitLabel?.trim() || "Coming Soon"}
                </span>
              </div>
              <p className="font-mono text-[11px] text-tertiary-text inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-cyan shrink-0" />
                <span>
                  {newsletterSection?.privacyNote?.trim() ||
                    "Newsletter subscriptions are currently inactive."}
                </span>
              </p>
            </div>
          </LiquidGlassPanel>
        </div>
      </section>
    </>
  );
}

export function PreviewContactBlocks({
  heroSection,
  contactFormSection,
  nextStepsSection,
  closingSection,
  site,
  siteOrigin,
}: {
  heroSection?: PreviewPageBlockByType<"heroSection">;
  contactFormSection?: PreviewPageBlockByType<"contactFormSection">;
  nextStepsSection?: PreviewPageBlockByType<"processSteps">;
  closingSection?: PreviewPageBlockByType<"callToAction">;
  site: PreviewSiteConfig;
  siteOrigin: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const highlights = (heroSection?.highlights ?? [])
    .map((h) => h.text)
    .filter(Boolean);
  const serviceOptions = (contactFormSection?.serviceOptions ?? [])
    .map((o) => o.label)
    .filter(Boolean);
  const budgetOptions = (contactFormSection?.budgetOptions ?? [])
    .map((o) => o.label)
    .filter(Boolean);
  const steps = nextStepsSection?.steps ?? [];

  const handleCopyEmail = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(site.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <section
        aria-labelledby="contact-hero-heading"
        className="relative w-full min-h-[80dvh] flex flex-col justify-center bg-[#08090B] pt-20 sm:pt-28 pb-12 sm:pb-16 overflow-hidden border-b border-border-subtle/40"
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[550px] pointer-events-none -z-10 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(12,192,253,0.12) 0%, rgba(59,10,107,0.06) 50%, transparent 80%)",
          }}
          aria-hidden="true"
        />
        <div className="container-fluid relative z-10 space-y-6">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-xs text-secondary-text">
              <li>
                <PreviewSiteLink
                  href="/"
                  siteOrigin={siteOrigin}
                  className="hover:text-cyan transition-colors"
                >
                  Home
                </PreviewSiteLink>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
              </li>
              <li className="text-cyan font-medium" aria-current="page">
                Contact
              </li>
            </ol>
          </nav>

          <LiquidGlassBadge variant="cyan" size="sm">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
            <span>
              {heroSection?.eyebrow?.trim() ||
                "GET IN TOUCH // TALENTWAVE DIGITAL"}
            </span>
          </LiquidGlassBadge>

          <h1
            id="contact-hero-heading"
            className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-primary-text leading-[1.03] max-w-4xl"
          >
            {heroSection?.heading?.trim() || "Start a conversation."}
          </h1>

          <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
            {heroSection?.subheading?.trim() ||
              "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Tell us what you're working on."}
          </p>

          {highlights.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {highlights.map((h) => (
                <span
                  key={h}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] font-mono text-xs text-primary-text"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan shrink-0" />
                  <span>{h}</span>
                </span>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a href={heroSection?.primaryCtaHref || "#inquiry-form"}>
              <Button variant="primary" size="lg">
                {heroSection?.primaryCtaLabel || "Fill Inquiry Form"}
              </Button>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-surface border border-border-subtle text-sm font-mono text-primary-text hover:border-cyan transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-cyan" />
              ) : (
                <Copy className="w-4 h-4 text-cyan" />
              )}
              <span>{copied ? "Copied Email" : site.contact.email}</span>
            </button>
          </div>
        </div>
      </section>

      <section
        id="inquiry-form"
        aria-labelledby="contact-form-heading"
        className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40"
      >
        <div className="container-fluid space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold block">
                  {contactFormSection?.eyebrow || "DIRECT COMMUNICATION"}
                </span>
                <h2
                  id="contact-form-heading"
                  className="font-display text-3xl sm:text-4xl font-bold text-primary-text"
                >
                  {contactFormSection?.heading || "Tell us about your project."}
                </h2>
                {contactFormSection?.description ? (
                  <p className="font-body text-secondary-text leading-relaxed">
                    {contactFormSection.description}
                  </p>
                ) : null}
              </div>

              {contactFormSection?.showStudioDetails !== false ? (
                <LiquidGlassPanel variant="default" className="p-6 space-y-4">
                  <div className="flex items-start gap-3 text-sm text-secondary-text">
                    <MapPin className="w-4 h-4 text-cyan shrink-0 mt-1" />
                    <span>{site.studio.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm font-mono text-secondary-text">
                    <Phone className="w-4 h-4 text-cyan shrink-0" />
                    <span>{site.contact.phoneDisplay}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm font-mono text-secondary-text">
                    <Mail className="w-4 h-4 text-cyan shrink-0" />
                    <span>{site.contact.email}</span>
                  </div>
                  <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between gap-4 flex-wrap">
                    <PreviewStudioClock
                      timezone={site.studio.timezone}
                      timezoneLabel={site.studio.timezoneLabel}
                    />
                    <div className="flex gap-2">
                      {site.social
                        .filter((s) => s.isVerified)
                        .map((s) => (
                          <a
                            key={s.label}
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-full border border-white/[0.08] text-secondary-text hover:text-cyan"
                          >
                            {renderSocialGlyph(s.label, "w-3.5 h-3.5")}
                          </a>
                        ))}
                    </div>
                  </div>
                </LiquidGlassPanel>
              ) : null}
            </div>

            <div className="lg:col-span-7">
              <LiquidGlassPanel
                variant="premium"
                glow={true}
                className="p-6 sm:p-10 space-y-6"
              >
                <div className="space-y-2 border-b border-white/[0.08] pb-4">
                  <h3 className="font-display text-2xl font-bold text-primary-text">
                    {contactFormSection?.formTitle || "Project Inquiry Form"}
                  </h3>
                  <p className="font-body text-sm text-secondary-text">
                    {contactFormSection?.formSubtitle ||
                      "Share your goals and our senior team will respond within one business day."}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    disabled
                    readOnly
                    value=""
                    placeholder="Full Name *"
                    aria-label="Full Name (Preview Only)"
                    className="w-full px-4 py-3 rounded-xl bg-surface/60 border border-white/[0.08] text-sm text-secondary-text"
                  />
                  <input
                    disabled
                    readOnly
                    value=""
                    placeholder="Phone / WhatsApp *"
                    aria-label="Phone (Preview Only)"
                    className="w-full px-4 py-3 rounded-xl bg-surface/60 border border-white/[0.08] text-sm text-secondary-text"
                  />
                  <input
                    disabled
                    readOnly
                    value=""
                    placeholder="Email Address"
                    aria-label="Email (Preview Only)"
                    className="w-full px-4 py-3 rounded-xl bg-surface/60 border border-white/[0.08] text-sm text-secondary-text"
                  />
                  <input
                    disabled
                    readOnly
                    value=""
                    placeholder="Company / Brand Name"
                    aria-label="Company (Preview Only)"
                    className="w-full px-4 py-3 rounded-xl bg-surface/60 border border-white/[0.08] text-sm text-secondary-text"
                  />
                </div>

                {serviceOptions.length > 0 ? (
                  <div className="space-y-2">
                    <span className="font-mono text-xs text-tertiary-text uppercase block">
                      Service Options ({serviceOptions.length})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {serviceOptions.map((opt) => (
                        <span
                          key={opt}
                          className="px-3 py-1.5 rounded-full bg-surface/60 border border-white/[0.08] font-mono text-xs text-secondary-text"
                        >
                          {opt}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {budgetOptions.length > 0 ? (
                  <div className="space-y-2">
                    <span className="font-mono text-xs text-tertiary-text uppercase block">
                      Budget Ranges ({budgetOptions.length})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {budgetOptions.map((opt) => (
                        <span
                          key={opt}
                          className="px-3 py-1.5 rounded-full bg-surface/60 border border-white/[0.08] font-mono text-xs text-secondary-text"
                        >
                          {opt}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <Button
                    type="button"
                    disabled
                    variant="primary"
                    size="lg"
                    rightIcon={<Send className="w-4 h-4" />}
                  >
                    {contactFormSection?.submitButtonLabel || "Send Inquiry"}
                  </Button>
                  <span className="font-mono text-xs text-amber-300/90">
                    Form submission is disabled in Preview Mode
                  </span>
                </div>
              </LiquidGlassPanel>
            </div>
          </div>
        </div>
      </section>

      {steps.length > 0 ? (
        <section className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40">
          <div className="container-fluid space-y-10">
            <div className="max-w-3xl space-y-3">
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold block">
                {nextStepsSection?.eyebrow ||
                  "PROCESS CLARITY // CLIENT ONBOARDING"}
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-primary-text">
                {nextStepsSection?.sectionTitle}
              </h2>
              {nextStepsSection?.sectionDescription ? (
                <p className="font-body text-secondary-text">
                  {nextStepsSection.sectionDescription}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {steps.map((step, idx) => {
                const Icon =
                  (step.iconKey && ICON_MAP[step.iconKey]) || Headphones;
                return (
                  <LiquidGlassPanel
                    key={`${step.title}-${idx}`}
                    variant="default"
                    className="p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-cyan font-bold">
                        {step.stepLabel || String(idx + 1).padStart(2, "0")}
                      </span>
                      <Icon className="w-4 h-4 text-cyan" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-primary-text">
                      {step.title}
                    </h3>
                    <p className="font-body text-sm text-secondary-text leading-relaxed">
                      {step.description}
                    </p>
                  </LiquidGlassPanel>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {closingSection ? (
        <PreviewCtaSection
          section={closingSection}
          site={site}
          siteOrigin={siteOrigin}
        />
      ) : null}
    </>
  );
}

export function PreviewServicesOverviewBlocks({
  heroSection,
  ctaSection,
  serviceCategories,
  publishedServices,
  site,
  siteOrigin,
}: {
  heroSection?: PreviewPageBlockByType<"heroSection">;
  ctaSection?: PreviewPageBlockByType<"callToAction">;
  serviceCategories: PreviewServiceCategory[];
  publishedServices: PreviewServiceData[];
  site: PreviewSiteConfig;
  siteOrigin: string;
}) {
  const serviceBySlug = new Map(publishedServices.map((s) => [s.slug, s]));
  return (
    <>
      <section className="relative min-h-[55vh] bg-[#08090B] pt-20 sm:pt-28 pb-12 sm:pb-16 border-b border-border-subtle/40 overflow-hidden">
        <div
          className="absolute top-16 left-1/2 -translate-x-1/2 w-[850px] h-[450px] pointer-events-none -z-10 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(12,192,253,0.14) 0%, rgba(8,126,170,0.06) 45%, transparent 80%)",
          }}
          aria-hidden="true"
        />
        <div className="container-fluid space-y-5 max-w-4xl">
          <LiquidGlassBadge variant="cyan" size="sm">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
            <span>
              {heroSection?.eyebrow?.trim() ||
                `FULL CAPABILITY PORTFOLIO // ${publishedServices.length} SERVICES`}
            </span>
          </LiquidGlassBadge>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-primary-text leading-[1.03]">
            {heroSection?.heading?.trim() ||
              "Connected services built to grow brands."}
          </h1>
          <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
            {heroSection?.subheading?.trim() ||
              "Explore our specialized digital marketing, creative engineering, and automation practices below."}
          </p>
        </div>
      </section>

      <section className="w-full bg-[#08090B] py-14 sm:py-20">
        <div className="container-fluid space-y-14">
          {serviceCategories.map((cat, catIdx) => (
            <div key={cat.category} className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-border-subtle/50">
                <span className="w-7 h-7 rounded-lg bg-cyan/10 border border-cyan/30 flex items-center justify-center font-mono text-xs text-cyan font-bold">
                  0{catIdx + 1}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary-text">
                  {cat.category}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cat.items.map((item) => {
                  const slug = item.href.replace("/services/", "");
                  const svc = serviceBySlug.get(slug);
                  return (
                    <PreviewSiteLink
                      key={item.href}
                      href={item.href}
                      siteOrigin={siteOrigin}
                      className="block group"
                    >
                      <LiquidGlassPanel
                        variant="interactive"
                        className="p-6 h-full flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs font-mono text-cyan">
                            <span>{svc?.serviceNumber || "SERVICE"}</span>
                            <ArrowUpRight className="w-4 h-4 text-tertiary-text group-hover:text-cyan" />
                          </div>
                          <h3 className="font-display text-xl font-bold text-primary-text group-hover:text-cyan transition-colors">
                            {item.title}
                          </h3>
                          <p className="font-body text-sm text-secondary-text leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-white/[0.06] font-mono text-xs text-cyan">
                          Explore Service →
                        </div>
                      </LiquidGlassPanel>
                    </PreviewSiteLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <PreviewCtaSection
        section={ctaSection}
        site={site}
        siteOrigin={siteOrigin}
      />
    </>
  );
}

export function PreviewAeoSummary({
  aeo,
  siteOrigin,
}: {
  aeo?: PreviewAeoData | null;
  siteOrigin: string;
}) {
  if (!aeo) return null;
  const hasAnswer = Boolean(aeo.directAnswer?.trim());
  const hasTakeaways = aeo.keyTakeaways.length > 0;
  const hasRefs = aeo.references.length > 0;
  const hasReviewer = Boolean(aeo.reviewedBy?.trim() || aeo.lastVerifiedAt?.trim());

  if (!hasAnswer && !hasTakeaways && !hasRefs && !hasReviewer) {
    return null;
  }

  return (
    <section
      aria-label="Key Summary & References"
      className="w-full bg-[#08090B] py-8 sm:py-10 border-b border-border-subtle/40"
    >
      <div className="container-fluid max-w-4xl">
        <LiquidGlassPanel
          variant="default"
          className="p-6 sm:p-8 space-y-5 border border-cyan/25"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan font-semibold">
              {aeo.contentType
                ? `${aeo.contentType.toUpperCase()} // DIRECT SUMMARY`
                : "DIRECT SUMMARY"}
            </span>
            {hasReviewer ? (
              <span className="font-mono text-[11px] text-tertiary-text">
                {[
                  aeo.reviewedBy ? `Reviewed by ${aeo.reviewedBy}` : null,
                  aeo.lastVerifiedAt
                    ? `Verified ${aeo.lastVerifiedAt.slice(0, 10)}`
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            ) : null}
          </div>

          {hasAnswer ? (
            <p className="font-body text-sm sm:text-base text-primary-text/95 leading-relaxed">
              {aeo.directAnswer}
            </p>
          ) : null}

          {hasTakeaways ? (
            <div className="space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-secondary-text block">
                Key Takeaways
              </span>
              <ul className="space-y-1.5">
                {aeo.keyTakeaways.map((point, idx) => (
                  <li
                    key={`${point}-${idx}`}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-secondary-text"
                  >
                    <CheckCircle2 className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {hasRefs ? (
            <div className="pt-3 border-t border-white/[0.08] space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-tertiary-text block">
                Sources &amp; References
              </span>
              <ul className="flex flex-wrap gap-2">
                {aeo.references.map((ref, idx) => (
                  <li key={`${ref.url}-${idx}`}>
                    <PreviewSiteLink
                      href={ref.url}
                      siteOrigin={siteOrigin}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-cyan hover:border-cyan/45 transition-colors"
                    >
                      <span>{ref.label}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </PreviewSiteLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </LiquidGlassPanel>
      </div>
    </section>
  );
}

export function PreviewStandardBlockRenderer({
  block,
  site,
  siteOrigin,
  cmsOrigin,
  publishedServices = [],
}: {
  block: PreviewPageSectionBlock;
  site: PreviewSiteConfig;
  siteOrigin: string;
  cmsOrigin: string;
  publishedServices?: PreviewServiceData[];
}) {
  switch (block.blockType) {
    case "heroSection": {
      const desktopImg = resolvePreviewMediaUrl(block.media, cmsOrigin, "");
      const mobileImg = resolvePreviewMediaUrl(block.mobileMedia, cmsOrigin, "");
      return (
        <section className="w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40">
          <div className="container-fluid space-y-6 max-w-5xl">
            {block.eyebrow ? (
              <LiquidGlassBadge variant="cyan" size="sm">
                <span>{block.eyebrow}</span>
              </LiquidGlassBadge>
            ) : null}
            <h1 className="font-display text-4xl sm:text-6xl font-bold text-primary-text">
              {block.heading}
            </h1>
            {block.subheading ? (
              <p className="font-body text-secondary-text text-lg leading-relaxed max-w-3xl">
                {block.subheading}
              </p>
            ) : null}
            {block.directAnswer ? (
              <div className="p-4 rounded-xl border border-cyan/25 bg-cyan/[0.04] text-sm text-primary-text/90 max-w-3xl">
                {block.directAnswer}
              </div>
            ) : null}
            {(block.primaryCtaLabel || block.secondaryCtaLabel) ? (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {block.primaryCtaLabel ? (
                  <PreviewSiteLink
                    href={block.primaryCtaHref || "/contact"}
                    siteOrigin={siteOrigin}
                  >
                    <Button variant="primary" size="md">
                      {block.primaryCtaLabel}
                    </Button>
                  </PreviewSiteLink>
                ) : null}
                {block.secondaryCtaLabel ? (
                  <PreviewSiteLink
                    href={block.secondaryCtaHref || "/services"}
                    siteOrigin={siteOrigin}
                  >
                    <Button variant="secondary" size="md">
                      {block.secondaryCtaLabel}
                    </Button>
                  </PreviewSiteLink>
                ) : null}
              </div>
            ) : null}
            {(desktopImg || mobileImg) ? (
              <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
                <picture>
                  {mobileImg ? (
                    <source media="(max-width: 767px)" srcSet={mobileImg} />
                  ) : null}
                  <img
                    src={desktopImg || mobileImg}
                    alt={block.heading}
                    className="w-full h-auto max-h-[420px] object-cover"
                  />
                </picture>
              </div>
            ) : null}
          </div>
        </section>
      );
    }
    case "richContent":
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div
            className={cn(
              "container-fluid space-y-6",
              block.maxWidth !== "wide" && "max-w-4xl",
            )}
          >
            {block.eyebrow ? (
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                {block.eyebrow}
              </span>
            ) : null}
            {block.sectionTitle ? (
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-primary-text">
                {block.sectionTitle}
              </h2>
            ) : null}
            {block.directAnswer ? (
              <div className="p-4 rounded-xl border border-cyan/25 bg-cyan/[0.04] text-sm text-primary-text/90">
                {block.directAnswer}
              </div>
            ) : null}
            <PreviewLexicalRenderer
              content={block.body}
              cmsOrigin={cmsOrigin}
              siteOrigin={siteOrigin}
            />
          </div>
        </section>
      );
    case "imageTextSection": {
      const desktopImg = resolvePreviewMediaUrl(
        block.desktopMedia,
        cmsOrigin,
        "",
      );
      const mobileImg = resolvePreviewMediaUrl(block.mobileMedia, cmsOrigin, "");
      const mediaLeft = block.alignment === "image-left";
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div
              className={cn(
                "lg:col-span-6 space-y-4",
                mediaLeft ? "lg:order-2" : "lg:order-1",
              )}
            >
              {block.eyebrow ? (
                <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                  {block.eyebrow}
                </span>
              ) : null}
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-primary-text">
                {block.heading}
              </h2>
              <PreviewLexicalRenderer
                content={block.copy}
                cmsOrigin={cmsOrigin}
                siteOrigin={siteOrigin}
              />
              {block.ctaLabel ? (
                <div className="pt-2">
                  <PreviewSiteLink
                    href={block.ctaHref || "/contact"}
                    siteOrigin={siteOrigin}
                  >
                    <Button
                      variant="primary"
                      size="md"
                      rightIcon={<ArrowUpRight className="w-4 h-4" />}
                    >
                      {block.ctaLabel}
                    </Button>
                  </PreviewSiteLink>
                </div>
              ) : null}
            </div>
            {(desktopImg || mobileImg) ? (
              <div
                className={cn(
                  "lg:col-span-6 overflow-hidden rounded-2xl border border-white/[0.10]",
                  mediaLeft ? "lg:order-1" : "lg:order-2",
                )}
              >
                <picture>
                  {mobileImg ? (
                    <source media="(max-width: 767px)" srcSet={mobileImg} />
                  ) : null}
                  <img
                    src={desktopImg || mobileImg}
                    alt={block.heading}
                    className="w-full h-auto object-cover"
                  />
                </picture>
              </div>
            ) : null}
          </div>
        </section>
      );
    }
    case "imageGallery": {
      const colClass =
        block.columns === "4"
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          : block.columns === "2"
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid space-y-6">
            {block.eyebrow ? (
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                {block.eyebrow}
              </span>
            ) : null}
            {block.heading ? (
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-primary-text">
                {block.heading}
              </h2>
            ) : null}
            {block.description ? (
              <p className="font-body text-secondary-text max-w-2xl text-sm sm:text-base">
                {block.description}
              </p>
            ) : null}
            <div className={cn("grid gap-6", colClass)}>
              {(block.items ?? []).map((item, idx) => {
                const dUrl = resolvePreviewMediaUrl(
                  item.desktopMedia,
                  cmsOrigin,
                  "",
                );
                const mUrl = resolvePreviewMediaUrl(
                  item.mobileMedia,
                  cmsOrigin,
                  "",
                );
                if (!dUrl && !mUrl) return null;
                return (
                  <LiquidGlassPanel
                    key={`${item.title || "img"}-${idx}`}
                    variant="default"
                    className="p-3 space-y-3 overflow-hidden"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/[0.08]">
                      <picture>
                        {mUrl ? (
                          <source media="(max-width: 767px)" srcSet={mUrl} />
                        ) : null}
                        <img
                          src={dUrl || mUrl}
                          alt={item.title || item.caption || "Gallery image"}
                          className="w-full h-full object-cover"
                        />
                      </picture>
                    </div>
                    {(item.title || item.caption) ? (
                      <div className="px-1 space-y-1">
                        {item.title ? (
                          <h3 className="font-display text-base font-bold text-primary-text">
                            {item.title}
                          </h3>
                        ) : null}
                        {item.caption ? (
                          <p className="font-body text-xs text-secondary-text">
                            {item.caption}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </LiquidGlassPanel>
                );
              })}
            </div>
          </div>
        </section>
      );
    }
    case "servicesShowcase": {
      const selectedIds = new Set(
        (block.selectedServices ?? []).map((s) =>
          typeof s === "string" ? s : String(s.id ?? ""),
        ),
      );
      const items =
        block.useAllPublishedServices !== false || selectedIds.size === 0
          ? publishedServices
          : publishedServices.filter((svc) => selectedIds.has(svc.id));
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-3 max-w-2xl">
                {block.eyebrow ? (
                  <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                    {block.eyebrow}
                  </span>
                ) : null}
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-text">
                  {block.heading}
                </h2>
                {block.description ? (
                  <p className="font-body text-secondary-text text-sm sm:text-base">
                    {block.description}
                  </p>
                ) : null}
              </div>
              {block.ctaLabel ? (
                <PreviewSiteLink
                  href={block.ctaHref || "/services"}
                  siteOrigin={siteOrigin}
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan"
                >
                  <span>{block.ctaLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </PreviewSiteLink>
              ) : null}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((svc, idx) => (
                <LiquidGlassPanel
                  key={svc.id}
                  variant="interactive"
                  className="p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-xs text-cyan font-bold">
                      {svc.serviceNumber || String(idx + 1).padStart(2, "0")} ·{" "}
                      {svc.category}
                    </span>
                    <h3 className="font-display text-xl font-bold text-primary-text">
                      {svc.title}
                    </h3>
                    <p className="font-body text-xs sm:text-sm text-secondary-text">
                      {svc.positioningStatement}
                    </p>
                  </div>
                  <PreviewSiteLink
                    href={`/services/${svc.slug}`}
                    siteOrigin={siteOrigin}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan"
                  >
                    <span>Explore Service</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </PreviewSiteLink>
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      );
    }
    case "statisticsSection":
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid space-y-8">
            {block.eyebrow ? (
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                {block.eyebrow}
              </span>
            ) : null}
            {block.heading ? (
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-text">
                {block.heading}
              </h2>
            ) : null}
            {block.description ? (
              <p className="font-body text-secondary-text max-w-2xl text-sm sm:text-base">
                {block.description}
              </p>
            ) : null}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {(block.metrics ?? []).map((m, idx) => (
                <LiquidGlassPanel
                  key={`${m.label}-${idx}`}
                  variant="default"
                  className="p-6 space-y-2"
                >
                  <div className="font-display text-3xl sm:text-4xl font-bold text-cyan">
                    {m.value}
                  </div>
                  <div className="font-display text-base font-semibold text-primary-text">
                    {m.label}
                  </div>
                  {m.context ? (
                    <p className="font-body text-xs text-secondary-text">
                      {m.context}
                    </p>
                  ) : null}
                  {m.sourceNote ? (
                    <p className="font-mono text-[10px] text-tertiary-text pt-1 border-t border-white/[0.06]">
                      {m.sourceNote}
                    </p>
                  ) : null}
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      );
    case "testimonialsSection": {
      const verifiedItems = (block.items ?? []).filter(
        (t) => t.verifiedPermission === true,
      );
      if (verifiedItems.length === 0) return null;
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid space-y-8">
            {block.eyebrow ? (
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                {block.eyebrow}
              </span>
            ) : null}
            {block.heading ? (
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-text">
                {block.heading}
              </h2>
            ) : null}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {verifiedItems.map((t, idx) => (
                <LiquidGlassPanel
                  key={`${t.authorName}-${idx}`}
                  variant="default"
                  className="p-6 flex flex-col justify-between space-y-4"
                >
                  <p className="font-body text-sm text-primary-text/95 leading-relaxed">
                    “{t.quote}”
                  </p>
                  <div className="pt-3 border-t border-white/[0.08]">
                    <div className="font-display text-sm font-bold text-primary-text">
                      {t.authorName}
                    </div>
                    {(t.authorRole || t.company) ? (
                      <div className="font-mono text-[11px] text-cyan">
                        {[t.authorRole, t.company].filter(Boolean).join(" · ")}
                      </div>
                    ) : null}
                  </div>
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      );
    }
    case "pricingSection":
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid space-y-8">
            {block.eyebrow ? (
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                {block.eyebrow}
              </span>
            ) : null}
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-text">
              {block.heading}
            </h2>
            {block.description ? (
              <p className="font-body text-secondary-text max-w-2xl text-sm sm:text-base">
                {block.description}
              </p>
            ) : null}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(block.tiers ?? []).map((tier, idx) => (
                <LiquidGlassPanel
                  key={`${tier.name}-${idx}`}
                  variant={tier.highlighted ? "premium" : "default"}
                  className={cn(
                    "p-6 sm:p-8 flex flex-col justify-between space-y-6",
                    tier.highlighted && "border-cyan/45",
                  )}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-primary-text">
                        {tier.name}
                      </h3>
                      {tier.badge ? (
                        <Badge variant="cyan">{tier.badge}</Badge>
                      ) : null}
                    </div>
                    <div>
                      <div className="font-display text-2xl sm:text-3xl font-bold text-cyan">
                        {tier.priceLabel}
                      </div>
                      {tier.billingPeriod ? (
                        <div className="font-mono text-xs text-tertiary-text">
                          {tier.billingPeriod}
                        </div>
                      ) : null}
                    </div>
                    {tier.description ? (
                      <p className="font-body text-sm text-secondary-text">
                        {tier.description}
                      </p>
                    ) : null}
                    {tier.features && tier.features.length > 0 ? (
                      <ul className="space-y-2 pt-3 border-t border-white/[0.08]">
                        {tier.features.map((f, fIdx) => (
                          <li
                            key={`${f.label}-${fIdx}`}
                            className="flex items-start gap-2 text-xs sm:text-sm text-secondary-text"
                          >
                            <Check className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                            <span>{f.label}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  {tier.ctaLabel ? (
                    <PreviewSiteLink
                      href={tier.ctaHref || "/contact"}
                      siteOrigin={siteOrigin}
                    >
                      <Button
                        variant={tier.highlighted ? "primary" : "secondary"}
                        size="md"
                        className="w-full"
                      >
                        {tier.ctaLabel}
                      </Button>
                    </PreviewSiteLink>
                  ) : null}
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      );
    case "logoShowcase":
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid space-y-6">
            {block.eyebrow ? (
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                {block.eyebrow}
              </span>
            ) : null}
            {block.heading ? (
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary-text">
                {block.heading}
              </h2>
            ) : null}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {(block.logos ?? []).map((entry, idx) => {
                const logoUrl = resolvePreviewMediaUrl(entry.logo, cmsOrigin, "");
                if (!logoUrl) return null;
                return (
                  <LiquidGlassPanel
                    key={`${entry.name}-${idx}`}
                    variant="default"
                    className="p-4 flex flex-col items-center justify-center text-center gap-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt={entry.name}
                      className="h-12 w-auto object-contain"
                    />
                    <span className="font-mono text-[11px] text-secondary-text truncate max-w-full">
                      {entry.name}
                    </span>
                  </LiquidGlassPanel>
                );
              })}
            </div>
          </div>
        </section>
      );
    case "videoSection": {
      const desktopPoster = resolvePreviewMediaUrl(
        block.posterDesktop,
        cmsOrigin,
        "",
      );
      const mobilePoster = resolvePreviewMediaUrl(
        block.posterMobile,
        cmsOrigin,
        "",
      );
      const safeVideoUrl = sanitizePreviewHref(block.externalVideoUrl);
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid max-w-5xl space-y-6">
            {block.eyebrow ? (
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                {block.eyebrow}
              </span>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-primary-text">
                {block.heading}
              </h2>
              {block.durationLabel ? (
                <span className="font-mono text-xs text-cyan border border-cyan/30 px-2.5 py-1 rounded-full">
                  {block.durationLabel}
                </span>
              ) : null}
            </div>
            {block.description ? (
              <p className="font-body text-sm sm:text-base text-secondary-text">
                {block.description}
              </p>
            ) : null}
            {(desktopPoster || mobilePoster) ? (
              <div className="overflow-hidden rounded-2xl border border-white/[0.10] relative">
                <picture>
                  {mobilePoster ? (
                    <source media="(max-width: 767px)" srcSet={mobilePoster} />
                  ) : null}
                  <img
                    src={desktopPoster || mobilePoster}
                    alt={block.heading}
                    className="w-full h-auto max-h-[460px] object-cover"
                  />
                </picture>
              </div>
            ) : null}
            {safeVideoUrl ? (
              <div>
                <a
                  href={safeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan hover:underline"
                >
                  <span>Open Video Source</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : null}
            {block.transcriptSummary ? (
              <div className="p-4 rounded-xl border border-white/[0.08] bg-surface/50 text-xs sm:text-sm text-secondary-text">
                {block.transcriptSummary}
              </div>
            ) : null}
          </div>
        </section>
      );
    }
    case "faqSection":
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid max-w-4xl space-y-6">
            {block.eyebrow ? (
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan block">
                {block.eyebrow}
              </span>
            ) : null}
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-primary-text">
              {block.sectionTitle || "Frequently Asked Questions"}
            </h2>
            {block.description ? (
              <p className="font-body text-sm sm:text-base text-secondary-text">
                {block.description}
              </p>
            ) : null}
            <div className="space-y-3">
              {(block.faqs ?? []).map((faq, idx) => (
                <LiquidGlassPanel
                  key={`${faq.question}-${idx}`}
                  variant="default"
                  className="p-0 overflow-hidden"
                >
                  <details className="liquid-accordion group w-full">
                    <summary className="flex items-center justify-between gap-4 p-6 cursor-pointer list-none">
                      <span className="font-display text-lg font-bold text-primary-text">
                        {faq.question}
                      </span>
                      <ChevronDown className="w-4 h-4 text-secondary-text group-open:rotate-180 group-open:text-cyan transition-transform" />
                    </summary>
                    <div className="px-6 pb-6 text-sm text-secondary-text leading-relaxed border-t border-white/[0.06] pt-4">
                      {faq.answer}
                    </div>
                  </details>
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      );
    case "mediaShowcase": {
      const mediaUrl = resolvePreviewMediaUrl(block.media, cmsOrigin, "");
      if (!mediaUrl) return null;
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid max-w-5xl space-y-4">
            {block.title ? (
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary-text">
                {block.title}
              </h2>
            ) : null}
            <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaUrl}
                alt={block.title || "Media Showcase"}
                className="w-full h-auto object-cover"
              />
            </div>
            {block.caption ? (
              <p className="font-mono text-xs text-secondary-text">
                {block.caption}
              </p>
            ) : null}
          </div>
        </section>
      );
    }
    case "callToAction":
      return (
        <PreviewCtaSection section={block} site={site} siteOrigin={siteOrigin} />
      );
    case "caseShowcase":
      return (
        <PreviewSelectedWork
          section={block}
          siteOrigin={siteOrigin}
          cmsOrigin={cmsOrigin}
        />
      );
    case "featureGrid":
      return (
        <PreviewServicesPillars section={block} siteOrigin={siteOrigin} />
      );
    case "processSteps":
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid space-y-8">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-text">
              {block.sectionTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {(block.steps ?? []).map((step, idx) => (
                <LiquidGlassPanel
                  key={`${step.title}-${idx}`}
                  variant="default"
                  className="p-6 space-y-3"
                >
                  <span className="font-mono text-xs text-cyan font-bold">
                    {step.stepLabel || String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-xl font-bold text-primary-text">
                    {step.title}
                  </h3>
                  <p className="font-body text-sm text-secondary-text">
                    {step.description}
                  </p>
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      );
    case "principleRows":
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-text">
              {block.heading}
            </h2>
            <div className="space-y-4">
              {(block.items ?? []).map((item, idx) => (
                <LiquidGlassPanel
                  key={`${item.title}-${idx}`}
                  variant="default"
                  className="p-6 space-y-2"
                >
                  <span className="font-mono text-xs text-cyan font-bold">
                    {item.stepLabel || String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-xl font-bold text-primary-text">
                    {item.title}
                  </h3>
                  <p className="font-body text-sm text-secondary-text">
                    {item.description}
                  </p>
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      );
    case "comparisonTable":
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-primary-text">
              {block.heading}
            </h2>
            <div className="space-y-3">
              {(block.rows ?? []).map((row, idx) => (
                <LiquidGlassPanel
                  key={`${row.title}-${idx}`}
                  variant="default"
                  className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                  <div className="font-display font-bold text-primary-text">
                    {row.title}
                  </div>
                  <div className="text-sm text-primary-text/90">
                    {row.connectedApproach}
                  </div>
                  <div className="text-sm text-secondary-text">
                    {row.traditionalAgency}
                  </div>
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      );
    case "newsletterSection":
      return (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid max-w-3xl text-center space-y-4">
            {block.badgeText ? (
              <LiquidGlassBadge variant="cyan" size="sm">
                <span>{block.badgeText}</span>
              </LiquidGlassBadge>
            ) : null}
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-primary-text">
              {block.heading}
            </h2>
            {block.description ? (
              <p className="font-body text-sm sm:text-base text-secondary-text">
                {block.description}
              </p>
            ) : null}
          </div>
        </section>
      );
    case "contactFormSection":
      return (
        <PreviewContactBlocks
          contactFormSection={block}
          site={site}
          siteOrigin={siteOrigin}
        />
      );
    default:
      return null;
  }
}
