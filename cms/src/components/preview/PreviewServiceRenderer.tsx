"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  LineChart,
  Lock,
  Mail,
  MessageSquare,
  Package,
  Shield,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";

import type {
  PreviewServiceData,
  PreviewSiteConfig,
} from "@/lib/preview/mappers";
import { PreviewLexicalRenderer } from "./PreviewLexicalRenderer";
import { PreviewAeoSummary } from "./PreviewPageBlocks";
import {
  Button,
  LiquidGlassBadge,
  LiquidGlassPanel,
  PreviewSiteLink,
} from "./PreviewPrimitives";

export function PreviewServiceRenderer({
  service,
  site,
  siteOrigin,
  cmsOrigin,
}: {
  service: PreviewServiceData;
  site: PreviewSiteConfig;
  siteOrigin: string;
  cmsOrigin: string;
}) {
  const {
    businessChallenges,
    solution,
    deliverables,
    approach,
    whyTalentwave,
    faqs,
    relatedServices,
  } = service;
  const whyIcons = [Shield, Lock, Code2, LineChart];

  return (
    <main
      id="main-content"
      className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white"
    >
      {/* SECTION 01 — SERVICE HERO */}
      <section
        aria-labelledby="service-hero-heading"
        className="relative w-full min-h-[90dvh] flex flex-col justify-center bg-[#08090B] pt-20 sm:pt-28 pb-12 sm:pb-16 overflow-hidden border-b border-border-subtle/40"
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[550px] pointer-events-none -z-10 opacity-70"
          style={{
            background: `radial-gradient(ellipse 65% 55% at 50% 50%, ${service.visualIdentity.ambientGlow} 0%, rgba(6,68,95,0.06) 50%, transparent 80%)`,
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
              <li>
                <PreviewSiteLink
                  href="/services"
                  siteOrigin={siteOrigin}
                  className="hover:text-cyan transition-colors"
                >
                  Services
                </PreviewSiteLink>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
              </li>
              <li className="text-cyan font-medium" aria-current="page">
                {service.title}
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <LiquidGlassBadge variant="cyan" size="sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
                  <span>
                    {`CATEGORY ${service.categoryNumber} // ${service.category.toUpperCase()}`}
                  </span>
                </LiquidGlassBadge>
              </div>

              <h1
                id="service-hero-heading"
                className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-primary-text leading-[1.02]"
              >
                {service.title}
              </h1>

              {service.positioningStatement ? (
                <p className="font-editorial text-2xl sm:text-3xl md:text-4xl text-cyan/90 font-normal leading-snug">
                  &ldquo;{service.positioningStatement}&rdquo;
                </p>
              ) : null}

              {service.heroSupportingCopy ? (
                <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed">
                  {service.heroSupportingCopy}
                </p>
              ) : null}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 sm:pt-6">
                <PreviewSiteLink
                  href="/contact"
                  siteOrigin={siteOrigin}
                  className="w-full sm:w-auto"
                >
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto px-8"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Discuss Your Project
                  </Button>
                </PreviewSiteLink>

                <a href="#approach" className="w-full sm:w-auto">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto px-8"
                  >
                    Explore Our Approach
                  </Button>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 lg:pt-4">
              <LiquidGlassPanel
                variant="default"
                glow={true}
                intensity="medium"
                className="p-8 sm:p-10 space-y-8"
              >
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan block">
                      SERVICE ARCHITECTURE
                    </span>
                    <span className="font-display text-lg font-bold text-primary-text">
                      Practice {service.serviceNumber}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-cyan/10 border border-cyan/30 flex items-center justify-center text-cyan">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>

                {service.heroCapabilities.length > 0 ? (
                  <div className="space-y-3">
                    <span className="font-mono text-xs uppercase tracking-wider text-tertiary-text block">
                      Core Focus Areas
                    </span>
                    <ul className="space-y-2.5">
                      {service.heroCapabilities.map((cap) => (
                        <li
                          key={cap}
                          className="flex items-center gap-2.5 font-mono text-xs sm:text-sm text-primary-text"
                        >
                          <CheckCircle2 className="w-4 h-4 text-cyan shrink-0" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-secondary-text">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan" />
                    <span>{site.availability.intakeNotice}</span>
                  </span>
                  <span className="text-tertiary-text uppercase">
                    {service.visualIdentity.diagramType}
                  </span>
                </div>
              </LiquidGlassPanel>
            </div>
          </div>
        </div>
      </section>

      {/* Optional AEO Summary & Verification */}
      <PreviewAeoSummary aeo={service.aeo} siteOrigin={siteOrigin} />

      {/* Optional Lexical Full Description */}
      {service.fullDescriptionLexical?.root?.children?.length ? (
        <section className="relative z-20 w-full bg-[#08090B] py-10 sm:py-12 border-b border-border-subtle/40">
          <div className="container-fluid max-w-4xl">
            <PreviewLexicalRenderer
              content={service.fullDescriptionLexical}
              cmsOrigin={cmsOrigin}
              siteOrigin={siteOrigin}
            />
          </div>
        </section>
      ) : null}

      {/* SECTION 02 — BUSINESS CHALLENGES */}
      {businessChallenges.challenges.length > 0 ? (
        <section
          id="challenges"
          aria-labelledby="challenges-heading"
          className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
        >
          <div className="container-fluid">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {businessChallenges.eyebrow}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                02 / THE CHALLENGE
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
              <div className="lg:col-span-8 space-y-3">
                <h2
                  id="challenges-heading"
                  className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
                >
                  {businessChallenges.heading}
                </h2>
              </div>
              <div className="lg:col-span-4 flex items-end">
                <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                  {businessChallenges.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {businessChallenges.challenges.map((challenge, idx) => (
                <LiquidGlassPanel
                  key={`${challenge.title}-${idx}`}
                  variant="default"
                  className="p-6 sm:p-7 flex flex-col justify-between space-y-5 h-full"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-cyan font-bold">
                        {`0${idx + 1} // PAIN POINT`}
                      </span>
                      <AlertCircle className="w-4 h-4 text-secondary-text" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                      {challenge.title}
                    </h3>
                    <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                      {challenge.description}
                    </p>
                  </div>

                  {challenge.symptom ? (
                    <div className="pt-4 border-t border-white/[0.06] space-y-1.5">
                      <span className="font-mono text-xs text-tertiary-text uppercase tracking-wider block">
                        Observable Symptom:
                      </span>
                      <p className="font-body text-xs sm:text-sm text-cyan/90 font-medium leading-relaxed">
                        {challenge.symptom}
                      </p>
                    </div>
                  ) : null}
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 03 — OUR SOLUTION */}
      {solution.capabilities.length > 0 ? (
        <section
          id="solution"
          aria-labelledby="solution-heading"
          className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
        >
          <div className="container-fluid">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {solution.eyebrow}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                03 / CAPABILITY ARCHITECTURE
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
              <div className="lg:col-span-8 space-y-3">
                <h2
                  id="solution-heading"
                  className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
                >
                  {solution.heading}
                </h2>
              </div>
              <div className="lg:col-span-4 flex items-end">
                <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                  {solution.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {solution.capabilities.map((cap, idx) => (
                <LiquidGlassPanel
                  key={`${cap.title}-${idx}`}
                  variant="interactive"
                  className="p-6 sm:p-8 space-y-5 flex flex-col justify-between h-full"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-cyan font-semibold tracking-wider">
                        MODULE 0{idx + 1}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-cyan/10 border border-cyan/20 flex items-center justify-center text-cyan">
                        <Zap className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                      {cap.title}
                    </h3>
                    <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                      {cap.description}
                    </p>
                  </div>

                  {cap.tags.length > 0 ? (
                    <div className="pt-6 border-t border-white/[0.08] flex flex-wrap gap-2">
                      {cap.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-white/[0.03] text-secondary-text border border-white/[0.08]"
                        >
                          <CheckCircle2 className="w-3 h-3 text-cyan shrink-0" />
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 04 — DELIVERABLES */}
      {deliverables.items.length > 0 ? (
        <section
          id="deliverables"
          aria-labelledby="deliverables-heading"
          className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
        >
          <div className="container-fluid">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {deliverables.eyebrow}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                04 / VERIFIABLE ASSETS
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
              <div className="lg:col-span-8 space-y-3">
                <h2
                  id="deliverables-heading"
                  className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
                >
                  {deliverables.heading}
                </h2>
              </div>
              <div className="lg:col-span-4 flex items-end">
                <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                  {deliverables.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {deliverables.items.map((item, idx) => (
                <LiquidGlassPanel
                  key={`${item.title}-${idx}`}
                  variant="default"
                  className="p-6 sm:p-8 space-y-5 flex flex-col justify-between h-full"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-cyan bg-cyan/10 border border-cyan/20 uppercase tracking-wider">
                        <Package className="w-3 h-3" />
                        <span>{item.category}</span>
                      </div>
                      <span className="font-mono text-xs text-tertiary-text">
                        DELIVERABLE 0{idx + 1}
                      </span>
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                      {item.title}
                    </h3>
                    <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="space-y-4 pt-6 border-t border-white/[0.08]">
                    {item.items.length > 0 ? (
                      <ul className="space-y-2.5">
                        {item.items.map((subItem) => (
                          <li
                            key={subItem}
                            className="flex items-start gap-2.5 text-xs sm:text-sm font-mono text-primary-text"
                          >
                            <Check className="w-3.5 h-3.5 text-cyan shrink-0 mt-0.5" />
                            <span>{subItem}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <div className="pt-3 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-tertiary-text">
                      <span>Standard Handover:</span>
                      <span className="text-secondary-text font-medium">
                        {item.format}
                      </span>
                    </div>
                  </div>
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 05 — OUR APPROACH */}
      {approach.steps.length > 0 ? (
        <section
          id="approach"
          aria-labelledby="approach-heading"
          className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
        >
          <div className="container-fluid">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {approach.eyebrow}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                05 / METHODOLOGY
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
              <div className="lg:col-span-8 space-y-3">
                <h2
                  id="approach-heading"
                  className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
                >
                  {approach.heading}
                </h2>
              </div>
              {approach.description ? (
                <div className="lg:col-span-4 flex items-end">
                  <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                    {approach.description}
                  </p>
                </div>
              ) : null}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 relative">
              {approach.steps.map((step, idx) => (
                <LiquidGlassPanel
                  key={`${step.step}-${idx}`}
                  variant="default"
                  className="p-6 sm:p-7 flex flex-col justify-between space-y-5 relative group h-full"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="w-8 h-8 rounded-full bg-cyan/10 border border-cyan/30 flex items-center justify-center font-mono text-xs text-cyan font-bold">
                        {step.step}
                      </span>
                      <span className="font-mono text-xs text-tertiary-text uppercase tracking-widest">
                        STAGE {step.step}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {step.tagline ? (
                        <span className="font-mono text-xs text-cyan tracking-wider uppercase block font-semibold">
                          {step.tagline}
                        </span>
                      ) : null}
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                        {step.title}
                      </h3>
                    </div>
                    <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {step.outcome ? (
                    <div className="pt-4 border-t border-white/[0.08] space-y-1">
                      <span className="font-mono text-xs text-tertiary-text uppercase tracking-wider block">
                        Stage Milestone:
                      </span>
                      <p className="font-body text-xs sm:text-sm text-primary-text font-medium">
                        {step.outcome}
                      </p>
                    </div>
                  ) : null}
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 06 — WHY TALENTWAVE */}
      {whyTalentwave.reasons.length > 0 ? (
        <section
          id="why-talentwave"
          aria-labelledby="why-heading"
          className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
        >
          <div className="container-fluid">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {whyTalentwave.eyebrow}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                06 / ADVANTAGES
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 mb-8 sm:mb-10">
              <div className="lg:col-span-8 space-y-3">
                <h2
                  id="why-heading"
                  className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
                >
                  {whyTalentwave.heading}
                </h2>
              </div>
              {whyTalentwave.description ? (
                <div className="lg:col-span-4 flex items-end">
                  <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                    {whyTalentwave.description}
                  </p>
                </div>
              ) : null}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {whyTalentwave.reasons.map((reason, idx) => {
                const Icon = whyIcons[idx % whyIcons.length];
                return (
                  <LiquidGlassPanel
                    key={`${reason.title}-${idx}`}
                    variant="default"
                    className="p-6 sm:p-8 space-y-5 flex flex-col justify-between h-full"
                  >
                    <div className="space-y-4">
                      <div className="w-10 h-10 rounded-xl bg-cyan/10 border border-cyan/25 flex items-center justify-center text-cyan shadow-[0_0_16px_rgba(12,192,253,0.15)]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                        {reason.title}
                      </h3>
                      <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                        {reason.description}
                      </p>
                    </div>

                    {reason.practicalValue ? (
                      <div className="pt-4 border-t border-white/[0.08] flex items-center gap-2 text-xs font-mono text-cyan">
                        <span className="font-semibold uppercase tracking-wider">
                          Client Benefit:
                        </span>
                        <span className="text-secondary-text font-normal">
                          {reason.practicalValue}
                        </span>
                      </div>
                    ) : null}
                  </LiquidGlassPanel>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 07 — FAQ */}
      {faqs.items.length > 0 ? (
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
        >
          <div className="container-fluid">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  {faqs.eyebrow}
                </span>
              </div>
              <span className="font-mono text-xs text-tertiary-text tracking-widest">
                07 / QUESTIONS
              </span>
            </div>

            <div className="max-w-3xl mb-6 sm:mb-8 space-y-3">
              <h2
                id="faq-heading"
                className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]"
              >
                {faqs.heading}
              </h2>
            </div>

            <div className="max-w-4xl space-y-3">
              {faqs.items.map((item) => (
                <LiquidGlassPanel
                  key={item.question}
                  variant="default"
                  className="p-0 overflow-hidden"
                >
                  <details
                    className="liquid-accordion group w-full"
                    name={`faq-${service.slug}`}
                  >
                    <summary className="flex items-center justify-between gap-4 p-6 sm:p-8 cursor-pointer list-none select-none hover:bg-surface/40 transition-colors">
                      <span className="font-display text-lg sm:text-xl font-bold text-primary-text group-hover:text-cyan transition-colors text-left leading-snug">
                        {item.question}
                      </span>
                      <div className="w-8 h-8 rounded-full border border-white/10 bg-[#08090B]/60 flex items-center justify-center shrink-0 text-secondary-text group-hover:text-cyan group-hover:border-cyan/30 transition-all">
                        <ChevronDown className="w-4 h-4 transition-transform duration-200 group-open:rotate-180 group-open:text-cyan" />
                      </div>
                    </summary>
                    <div className="px-6 pb-6 sm:px-8 sm:pb-8 pt-2">
                      <p className="font-body text-secondary-text text-sm sm:text-[15px] leading-relaxed border-t border-white/[0.06] pt-4">
                        {item.answer}
                      </p>
                    </div>
                  </details>
                </LiquidGlassPanel>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 08 — RELATED SERVICES */}
      {relatedServices.length > 0 ? (
        <section
          id="related-services"
          aria-labelledby="related-heading"
          className="relative z-20 w-full bg-[#08090B] py-8 sm:py-10 lg:py-12 border-b border-border-subtle/40 overflow-hidden"
        >
          <div className="container-fluid">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan" />
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                  CONNECTED CAPABILITIES
                </span>
              </div>
              <PreviewSiteLink
                href="/services"
                siteOrigin={siteOrigin}
                className="font-mono text-xs text-secondary-text hover:text-cyan transition-colors"
              >
                All Services →
              </PreviewSiteLink>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {relatedServices.map((rel) => (
                <PreviewSiteLink
                  key={rel.slug}
                  href={`/services/${rel.slug}`}
                  siteOrigin={siteOrigin}
                  className="block group h-full"
                >
                  <LiquidGlassPanel
                    variant="interactive"
                    className="p-6 sm:p-7 h-full flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-cyan uppercase tracking-wider">
                          {rel.category}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-tertiary-text group-hover:text-cyan transition-all" />
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text group-hover:text-cyan transition-colors leading-snug">
                        {rel.title}
                      </h3>
                      <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                        {rel.description}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-white/[0.06] font-mono text-xs text-cyan flex items-center gap-1 group-hover:underline">
                      <span>Explore Service</span>
                      <span>→</span>
                    </div>
                  </LiquidGlassPanel>
                </PreviewSiteLink>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* SECTION 09 — SERVICE CTA */}
      <section
        id="project-enquiry"
        aria-labelledby="service-cta-heading"
        className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/60 overflow-hidden"
      >
        <div className="container-fluid relative z-10">
          <LiquidGlassPanel
            variant="premium"
            glow={true}
            intensity="medium"
            className="max-w-4xl mx-auto p-8 sm:p-12 text-center space-y-6 rounded-3xl"
          >
            <LiquidGlassBadge variant="cyan" size="md">
              <span className="w-2 h-2 rounded-full bg-cyan animate-pulse inline-block" />
              <span>Ready to Transform {service.title}?</span>
            </LiquidGlassBadge>

            <h2
              id="service-cta-heading"
              className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-primary-text leading-[1.08]"
            >
              Let&apos;s build your{" "}
              <span className="font-editorial italic font-normal text-cyan">
                growth architecture
              </span>
              .
            </h2>

            <p className="font-body text-secondary-text text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Speak directly with our strategists and engineers about how{" "}
              {service.title} fits into your commercial roadmap.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <PreviewSiteLink
                href="/contact"
                siteOrigin={siteOrigin}
                className="w-full sm:w-auto"
              >
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto px-8"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Start a Project
                </Button>
              </PreviewSiteLink>
              <a href={site.contact.emailLink} className="w-full sm:w-auto">
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto px-8"
                  leftIcon={<MessageSquare className="w-4 h-4 text-cyan" />}
                >
                  Email Our Team
                </Button>
              </a>
            </div>

            <div className="pt-6 border-t border-white/[0.08] flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-secondary-text">
              <a
                href={site.contact.emailLink}
                className="inline-flex items-center gap-2 hover:text-cyan transition-colors"
              >
                <Mail className="w-4 h-4 text-cyan" />
                <span>{site.contact.email}</span>
              </a>
            </div>
          </LiquidGlassPanel>
        </div>
      </section>
    </main>
  );
}
