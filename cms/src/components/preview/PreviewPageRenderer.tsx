"use client";

import * as React from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  FileText,
  Mail,
  MapPin,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

import type { PreviewShellContext } from "@/lib/preview/data";
import {
  findPreviewPageBlock,
  type PreviewPageData,
} from "@/lib/preview/mappers";
import { PreviewLexicalRenderer } from "./PreviewLexicalRenderer";
import {
  PreviewAboutInteractiveSections,
  PreviewAeoSummary,
  PreviewBlogOverviewBlocks,
  PreviewContactBlocks,
  PreviewCtaSection,
  PreviewSelectedWork,
  PreviewServicesOverviewBlocks,
  PreviewServicesPillars,
  PreviewStandardBlockRenderer,
} from "./PreviewPageBlocks";
import {
  Badge,
  LiquidGlassBadge,
  LiquidGlassPanel,
  PreviewSiteLink,
} from "./PreviewPrimitives";

function HomeHeroPreview({
  page,
  siteOrigin,
}: {
  page: PreviewPageData;
  siteOrigin: string;
}) {
  const heroConfig = page.heroConfig;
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

  return (
    <section className="relative bg-[#08090B] text-primary-text overflow-hidden">
      <div className="relative min-h-[92vh] w-full flex flex-col justify-between pt-10 sm:pt-14 pb-8 sm:pb-12 px-6 sm:px-12 lg:px-16 xl:px-24 2xl:px-32">
        {/* Static 3D Sculpture Fallback Backdrop */}
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-fallback/stage-0-sculpture.webp"
            alt="Talentwave Digital 3D Organic Radial Sculpture"
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent via-[#08090B]/60 to-[#08090B]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,#08090B_100%)] opacity-75" />
        </div>

        <div className="relative z-20 flex items-center justify-between gap-4">
          <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-secondary-text drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            {topTag}
          </span>
        </div>

        <div className="relative z-20 py-14 sm:py-20 select-none">
          <div className="hidden md:flex items-center justify-between">
            <div className="w-[38%] text-left">
              <h1 className="font-editorial text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] leading-[0.88] tracking-tight text-primary-text drop-shadow-[0_8px_32px_rgba(8,9,11,0.95)]">
                {leftWord}
              </h1>
            </div>
            <div className="w-[24%]" aria-hidden="true" />
            <div className="w-[38%] text-right pt-6 sm:pt-12">
              <h1 className="font-editorial text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] leading-[0.88] tracking-tight text-primary-text drop-shadow-[0_8px_32px_rgba(8,9,11,0.95)]">
                {rightWord}
              </h1>
            </div>
          </div>
          <div className="flex flex-col md:hidden gap-6">
            <h1 className="font-editorial text-5xl sm:text-6xl leading-none tracking-tight text-primary-text">
              {leftWord}
            </h1>
            <h1 className="font-editorial text-5xl sm:text-6xl leading-none tracking-tight text-primary-text text-right">
              {rightWord}
            </h1>
          </div>
        </div>

        <div className="relative z-20 max-w-4xl mx-auto text-center pb-8 space-y-4">
          <Badge
            variant="cyan"
            size="sm"
            className="font-mono text-[10px] sm:text-xs tracking-[0.25em] uppercase px-3.5 py-1 bg-[#08090B]/80 border-cyan/40 text-cyan"
          >
            {manifestoBadge}
          </Badge>
          <h2 className="font-editorial text-xl sm:text-2xl md:text-3xl text-[#E2E8F0] font-normal leading-[1.25] tracking-wide uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
            {manifestoHeading}
          </h2>
          <p className="font-body text-xs sm:text-sm md:text-base text-[#CBD5E1] max-w-2xl mx-auto leading-relaxed">
            {manifestoBody}
          </p>
        </div>

        <div className="relative z-20 flex items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-display text-[11px] sm:text-xs uppercase tracking-widest text-secondary-text font-semibold">
              {cornerPillars}
            </p>
            <PreviewSiteLink
              href={ctaHref}
              siteOrigin={siteOrigin}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs text-cyan hover:text-white transition-colors"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </PreviewSiteLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PreviewPageRenderer({
  page,
  shell,
}: {
  page: PreviewPageData;
  shell: PreviewShellContext;
}) {
  const { site, siteOrigin, cmsOrigin } = shell;

  if (page.pageTemplate === "home") {
    const hasCtaBlock = page.sections.some((b) => b.blockType === "callToAction");

    return (
      <main
        id="main-content"
        className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white"
      >
        <HomeHeroPreview page={page} siteOrigin={siteOrigin} />

        <PreviewAeoSummary aeo={page.aeo} siteOrigin={siteOrigin} />

        {page.sections.map((block, idx) => {
          const key = block.id ?? `${block.blockType}-${idx}`;
          if (block.blockType === "featureGrid" && block.layoutVariant === "pillars-3") {
            const introPillars = block.items ?? [];
            return (
              <section
                key={key}
                id="agency-intro"
                aria-labelledby="agency-intro-heading"
                className="relative z-20 w-full bg-[#08090B] pt-8 sm:pt-12 pb-12 sm:pb-16 overflow-hidden"
              >
                <div className="container-fluid space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
                      <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                        {block.eyebrow ||
                          "INDEPENDENT DIGITAL MARKETING AGENCY"}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-tertiary-text tracking-widest">
                      {block.sectionTag || "01 / INTRODUCTION"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
                    <div className="lg:col-span-8">
                      <h2
                        id="agency-intro-heading"
                        className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-primary-text leading-[1.04]"
                      >
                        {block.sectionTitle}
                      </h2>
                    </div>
                    <div className="lg:col-span-4 space-y-6">
                      {block.sectionDescription ? (
                        <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                          {block.sectionDescription}
                        </p>
                      ) : null}
                      {block.primaryLinkLabel ? (
                        <PreviewSiteLink
                          href={block.primaryLinkHref || "/about"}
                          siteOrigin={siteOrigin}
                          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan hover:text-white transition-colors"
                        >
                          <span>{block.primaryLinkLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </PreviewSiteLink>
                      ) : null}
                    </div>
                  </div>

                  {introPillars.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                      {introPillars.map((item, pIdx) => {
                        const Icon =
                          pIdx === 1
                            ? Sparkles
                            : pIdx === 2
                              ? TrendingUp
                              : Target;
                        return (
                          <div
                            key={`${item.title}-${pIdx}`}
                            className="liquid-glass-interactive rounded-2xl p-6 sm:p-8 space-y-4"
                          >
                            <div className="w-10 h-10 rounded-xl border border-cyan/25 bg-[#08090B]/60 flex items-center justify-center text-cyan">
                              <Icon className="w-5 h-5" />
                            </div>
                            {item.stepLabel ? (
                              <span className="font-mono text-[10px] uppercase tracking-widest text-cyan block">
                                {item.stepLabel}
                              </span>
                            ) : null}
                            <h3 className="font-display text-xl font-bold text-primary-text">
                              {item.title}
                            </h3>
                            <p className="font-body text-sm text-secondary-text leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </section>
            );
          }

          if (
            block.blockType === "featureGrid" &&
            block.layoutVariant === "services-pillars"
          ) {
            return (
              <PreviewServicesPillars
                key={key}
                section={block}
                siteOrigin={siteOrigin}
              />
            );
          }

          if (block.blockType === "caseShowcase") {
            return (
              <PreviewSelectedWork
                key={key}
                section={block}
                siteOrigin={siteOrigin}
                cmsOrigin={cmsOrigin}
              />
            );
          }

          if (block.blockType === "processSteps") {
            return (
              <section
                key={key}
                id="process"
                aria-labelledby="process-heading"
                className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/50"
              >
                <div className="container-fluid space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40">
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-cyan" />
                      <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                        {block.eyebrow || "OUR PROCESS"}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-tertiary-text tracking-widest">
                      {block.sectionTag || "04 / METHODOLOGY"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-14 items-end">
                    <h2
                      id="process-heading"
                      className="lg:col-span-8 font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
                    >
                      {block.sectionTitle}
                    </h2>
                    {block.sectionDescription ? (
                      <p className="lg:col-span-4 font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                        {block.sectionDescription}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                    {(block.steps ?? []).map((stg, sIdx) => (
                      <LiquidGlassPanel
                        key={`${stg.title}-${sIdx}`}
                        variant="interactive"
                        className="h-full p-6 sm:p-8 flex flex-col justify-between space-y-5"
                      >
                        <div className="space-y-3">
                          <span className="font-mono text-xs text-cyan font-bold block">
                            {stg.stepLabel || String(sIdx + 1).padStart(2, "0")}
                          </span>
                          {stg.tagline ? (
                            <span className="font-mono text-[11px] uppercase tracking-wider text-tertiary-text block">
                              {stg.tagline}
                            </span>
                          ) : null}
                          <h3 className="font-display text-xl font-bold text-primary-text">
                            {stg.title}
                          </h3>
                          <p className="font-body text-sm text-secondary-text leading-relaxed">
                            {stg.description}
                          </p>
                        </div>
                        {stg.focusItems && stg.focusItems.length > 0 ? (
                          <ul className="pt-4 border-t border-white/[0.08] space-y-1.5">
                            {stg.focusItems.map((f, i) => (
                              <li
                                key={`${f.item}-${i}`}
                                className="font-mono text-[11px] text-secondary-text flex items-center gap-2"
                              >
                                <span className="w-1 h-1 rounded-full bg-cyan shrink-0" />
                                <span>{f.item}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </LiquidGlassPanel>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (block.blockType === "principleRows") {
            return (
              <section
                key={key}
                id="why-talentwave"
                aria-labelledby="why-heading"
                className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/50"
              >
                <div className="container-fluid space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40">
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-cyan" />
                      <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                        {block.eyebrow || "WHY PARTNER WITH US"}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-tertiary-text tracking-widest">
                      {block.sectionTag || "05 / THE DIFFERENCE"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-14 items-start">
                    <h2
                      id="why-heading"
                      className="lg:col-span-8 font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
                    >
                      {block.heading}
                    </h2>
                    {block.description ? (
                      <p className="lg:col-span-4 font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                        {block.description}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-4">
                    {(block.items ?? []).map((item, wIdx) => (
                      <LiquidGlassPanel
                        key={`${item.title}-${wIdx}`}
                        variant="interactive"
                        className="p-6 sm:p-8"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                          <div className="lg:col-span-2 flex items-center gap-4">
                            <span className="font-mono text-2xl font-bold text-tertiary-text">
                              {item.stepLabel || String(wIdx + 1).padStart(2, "0")}
                            </span>
                            <div className="w-8 h-8 rounded-full liquid-glass-cyan flex items-center justify-center text-cyan">
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                          </div>
                          <div className="lg:col-span-5 space-y-1">
                            <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text">
                              {item.title}
                            </h3>
                            {item.statement || item.tag ? (
                              <p className="font-mono text-xs text-cyan">
                                {item.statement || item.tag}
                              </p>
                            ) : null}
                          </div>
                          <p className="lg:col-span-5 font-body text-sm text-secondary-text leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </LiquidGlassPanel>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          return (
            <PreviewStandardBlockRenderer
              key={key}
              block={block}
              site={site}
              siteOrigin={siteOrigin}
              cmsOrigin={cmsOrigin}
              publishedServices={shell.publishedServices}
            />
          );
        })}

        {!hasCtaBlock ? (
          <PreviewCtaSection site={site} siteOrigin={siteOrigin} />
        ) : null}
      </main>
    );
  }

  if (page.pageTemplate === "about") {
    return (
      <main
        id="main-content"
        className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white"
      >
        <PreviewAboutInteractiveSections
          heroSection={findPreviewPageBlock(page, "heroSection")}
          whoWeAreSection={findPreviewPageBlock(page, "featureGrid")}
          philosophySection={findPreviewPageBlock(page, "principleRows")}
          processSection={findPreviewPageBlock(page, "processSteps")}
          differenceSection={findPreviewPageBlock(page, "comparisonTable")}
          ctaSection={findPreviewPageBlock(page, "callToAction")}
          site={site}
          siteOrigin={siteOrigin}
        />
      </main>
    );
  }

  if (page.pageTemplate === "services-overview") {
    return (
      <main
        id="main-content"
        className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white"
      >
        <PreviewServicesOverviewBlocks
          heroSection={findPreviewPageBlock(page, "heroSection")}
          ctaSection={findPreviewPageBlock(page, "callToAction")}
          serviceCategories={shell.serviceCategories}
          publishedServices={shell.publishedServices}
          site={site}
          siteOrigin={siteOrigin}
        />
      </main>
    );
  }

  if (page.pageTemplate === "blog-overview") {
    return (
      <main
        id="main-content"
        className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white overflow-x-hidden"
      >
        <PreviewBlogOverviewBlocks
          heroSection={findPreviewPageBlock(page, "heroSection")}
          newsletterSection={findPreviewPageBlock(page, "newsletterSection")}
          publishedArticles={shell.publishedArticles}
          categoryLabels={shell.blogCategoryLabels}
          siteOrigin={siteOrigin}
        />
      </main>
    );
  }

  if (page.pageTemplate === "contact") {
    return (
      <main
        id="main-content"
        className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white"
      >
        <PreviewContactBlocks
          heroSection={findPreviewPageBlock(page, "heroSection")}
          contactFormSection={findPreviewPageBlock(page, "contactFormSection")}
          nextStepsSection={findPreviewPageBlock(page, "processSteps")}
          closingSection={findPreviewPageBlock(page, "callToAction")}
          site={site}
          siteOrigin={siteOrigin}
        />
      </main>
    );
  }

  if (page.pageTemplate === "legal") {
    const isTerms = page.slug === "terms";
    const badgeLabel =
      page.legalMeta?.badgeLabel?.trim() ||
      (isTerms ? "TERMS ARCHITECTURE" : "LEGAL ARCHITECTURE");
    const lastUpdated =
      page.legalMeta?.lastUpdatedLabel?.trim() || "November 21, 2026";
    const effectiveDate =
      page.legalMeta?.effectiveDateLabel?.trim() || "November 2026";
    const showContactCard = page.legalMeta?.showContactCard !== false;

    return (
      <main
        id="main-content"
        className="min-h-screen bg-[#08090B] text-primary-text pt-16 sm:pt-24 pb-24 selection:bg-[#0CC0FD]/30 selection:text-white"
      >
        <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 max-w-4xl mx-auto">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 font-mono text-xs text-secondary-text">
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
                {page.title}
              </li>
            </ol>
          </nav>

          <div className="space-y-4 border-b border-white/[0.08] pb-10 mb-12">
            <LiquidGlassBadge variant="cyan" size="sm">
              {isTerms ? (
                <FileText className="w-3.5 h-3.5 text-cyan mr-1.5" />
              ) : (
                <Shield className="w-3.5 h-3.5 text-cyan mr-1.5" />
              )}
              <span>{badgeLabel}</span>
            </LiquidGlassBadge>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-primary-text">
              {page.title}
            </h1>
            <p className="font-mono text-xs text-tertiary-text">
              Last Updated: {lastUpdated} · Effective Date: {effectiveDate}
            </p>
          </div>

          <div className="space-y-8">
            {page.contentLexical?.root?.children?.length ? (
              <PreviewLexicalRenderer
                content={page.contentLexical}
                cmsOrigin={cmsOrigin}
                siteOrigin={siteOrigin}
                className="space-y-6 text-secondary-text font-body text-sm sm:text-base leading-relaxed"
              />
            ) : page.summary ? (
              <p className="font-body text-secondary-text text-base leading-relaxed">
                {page.summary}
              </p>
            ) : null}

            {showContactCard ? (
              <div className="p-5 rounded-xl bg-surface/60 border border-white/[0.08] space-y-2.5 mt-4">
                <div className="font-display font-semibold text-primary-text">
                  {site.name}
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-secondary-text">
                  <MapPin className="w-3.5 h-3.5 text-cyan shrink-0" />
                  <a
                    href={site.studio.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cyan transition-colors"
                  >
                    {site.studio.address}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-secondary-text">
                  <Mail className="w-3.5 h-3.5 text-cyan shrink-0" />
                  <a
                    href={site.contact.emailLink}
                    className="hover:text-cyan transition-colors"
                  >
                    {site.contact.email}
                  </a>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </main>
    );
  }

  // Standard Editorial Page Template
  const hasHeroBlock = page.sections.some((b) => b.blockType === "heroSection");
  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white"
    >
      {!hasHeroBlock ? (
        <section className="w-full bg-[#08090B] pt-16 sm:pt-24 pb-12 border-b border-border-subtle/40">
          <div className="container-fluid max-w-4xl space-y-4">
            <LiquidGlassBadge variant="cyan" size="sm">
              <span>TALENTWAVE DIGITAL // PAGE</span>
            </LiquidGlassBadge>
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-primary-text">
              {page.title}
            </h1>
            {page.summary ? (
              <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                {page.summary}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {page.contentLexical?.root?.children?.length ? (
        <section className="w-full py-12 sm:py-16 border-b border-border-subtle/40">
          <div className="container-fluid max-w-4xl">
            <PreviewLexicalRenderer
              content={page.contentLexical}
              cmsOrigin={cmsOrigin}
              siteOrigin={siteOrigin}
            />
          </div>
        </section>
      ) : null}

      <PreviewAeoSummary aeo={page.aeo} siteOrigin={siteOrigin} />

      {page.sections.map((block, idx) => (
        <PreviewStandardBlockRenderer
          key={block.id ?? `${block.blockType}-${idx}`}
          block={block}
          site={site}
          siteOrigin={siteOrigin}
          cmsOrigin={cmsOrigin}
          publishedServices={shell.publishedServices}
        />
      ))}
    </main>
  );
}
