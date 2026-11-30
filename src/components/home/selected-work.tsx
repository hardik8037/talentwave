"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Zap,
  TrendingUp,
  Cpu,
  Layers,
  ShieldCheck,
  BarChart3,
  MessageSquareCode,
} from "lucide-react";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { cn } from "@/lib/utils";

type ProjectCategory = "all" | "web" | "ads" | "brand" | "ai";

interface ProjectCase {
  id: string;
  categoryKey: "web" | "ads" | "brand" | "ai";
  number: string;
  categoryLabel: string;
  clientArchetype: string;
  title: string;
  tagline: string;
  description: string;
  metrics: {
    primary: string;
    secondary: string;
    badge: string;
  };
  deliverables: string[];
  href: string;
  renderMockup: () => React.ReactNode;
}

const PROJECTS: ProjectCase[] = [
  {
    id: "case-apex-3d",
    categoryKey: "web",
    number: "01",
    categoryLabel: "WEB ENGINEERING & 3D",
    clientArchetype: "B2B Enterprise Technology",
    title: "Apex Global Tech — High-Speed WebGL Architecture",
    tagline: "Sub-second load times with fluid interactive 3D product previews.",
    description:
      "Architected a Next.js 15 enterprise web platform featuring custom WebGL shaders, zero-layout-shift hydration, and frictionless conversion pathways engineered for global enterprise buyers.",
    metrics: {
      primary: "0.42s LCP",
      secondary: "+184% Time on Site",
      badge: "100/100 Core Vitals",
    },
    deliverables: [
      "Next.js 15 App Router",
      "Three.js / WebGL",
      "Liquid Glass System",
      "Performance First",
    ],
    href: "/services/web-development",
    renderMockup: () => (
      <div className="relative w-full h-full bg-[#0B0E14] flex flex-col justify-between p-4 sm:p-5 select-none overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-cyan/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-violet/20 rounded-full blur-2xl pointer-events-none" />

        {/* Browser Top Bar */}
        <div className="relative z-10 flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] border border-white/[0.06] text-[11px] font-mono text-tertiary-text">
            <ShieldCheck className="w-3 h-3 text-cyan" />
            <span>apex-platform.internal/3d</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            60 FPS
          </span>
        </div>

        {/* 3D Wireframe HUD Canvas Mockup */}
        <div className="relative z-10 my-auto py-3 sm:py-4">
          <div className="relative w-full h-28 sm:h-32 rounded-lg border border-cyan/20 bg-black/40 flex items-center justify-center overflow-hidden">
            {/* Background Grid Lines */}
            <div
              className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#0CC0FD_1px,transparent_1px),linear-gradient(to_bottom,#0CC0FD_1px,transparent_1px)] bg-[size:16px_16px]"
              aria-hidden="true"
            />

            {/* Central Geometric 3D Mesh Representation */}
            <div className="relative flex items-center justify-center">
              {/* Outer rotating ring effect */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border border-cyan/40 border-dashed animate-[spin_16s_linear_infinite]" />
              {/* Inner diamond */}
              <div className="absolute w-12 h-12 sm:w-14 sm:h-14 border border-cyan bg-cyan/10 rotate-45 flex items-center justify-center shadow-[0_0_24px_rgba(12,192,253,0.35)]">
                <Cpu className="w-6 h-6 text-cyan -rotate-45" />
              </div>
            </div>

            {/* Top Left Floating Stat Badge */}
            <div className="absolute top-2 left-2.5 px-2 py-0.5 rounded bg-black/60 border border-white/10 font-mono text-[10px] text-cyan">
              LCP: 0.42s
            </div>

            {/* Bottom Right Floating Badge */}
            <div className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded bg-black/60 border border-white/10 font-mono text-[10px] text-secondary-text">
              SHADERS: COMPILED
            </div>
          </div>
        </div>

        {/* Live System Telemetry Bar */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono pt-2.5 border-t border-white/[0.06]">
          <span className="text-secondary-text">LATENCY: 14ms</span>
          <span className="text-cyan font-semibold">LIGHTHOUSE 100/100</span>
        </div>
      </div>
    ),
  },
  {
    id: "case-vanguard-growth",
    categoryKey: "ads",
    number: "02",
    categoryLabel: "PERFORMANCE MARKETING",
    clientArchetype: "High-Growth SaaS & E-Commerce",
    title: "Vanguard Scale — Multi-Channel Growth Engine",
    tagline: "Algorithmic targeting and attribution that lower acquisition costs.",
    description:
      "Constructed a full-funnel paid search and social acquisition engine across Google Performance Max and Meta, paired with disciplined creative testing and conversion tracking.",
    metrics: {
      primary: "4.2x ROAS",
      secondary: "-38% Acquisition Cost",
      badge: "+240% Conv. Velocity",
    },
    deliverables: [
      "Google Performance Max",
      "Meta Conversion API",
      "Attribution Modeling",
      "Iterative Creative",
    ],
    href: "/services/performance-marketing",
    renderMockup: () => (
      <div className="relative w-full h-full bg-[#0B0E14] flex flex-col justify-between p-4 sm:p-5 select-none overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-10 -left-10 w-44 h-44 bg-cyan/15 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header Bar */}
        <div className="relative z-10 flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] border border-white/[0.06] text-[11px] font-mono text-tertiary-text">
            <BarChart3 className="w-3 h-3 text-cyan" />
            <span>ads-attribution.vanguard</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-cyan font-semibold">
            ROAS 4.2x
          </span>
        </div>

        {/* Vector SVG Telemetry Graph */}
        <div className="relative z-10 my-auto py-2 sm:py-3">
          <div className="relative w-full h-28 sm:h-32 rounded-lg border border-white/[0.08] bg-black/40 p-2.5 flex flex-col justify-between">
            {/* Top Metric Bar */}
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-secondary-text">MONTHLY PIPELINE</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +240% GROWTH
              </span>
            </div>

            {/* SVG Wave Chart */}
            <div className="w-full h-16 sm:h-18 relative">
              <svg
                viewBox="0 0 300 80"
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0CC0FD" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#0CC0FD" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal Guide Lines */}
                <line x1="0" y1="20" x2="300" y2="20" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                <line x1="0" y1="50" x2="300" y2="50" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />

                {/* Area Fill */}
                <path
                  d="M 0 65 Q 50 55, 100 48 T 200 28 T 300 10 L 300 80 L 0 80 Z"
                  fill="url(#chartGradient)"
                />
                {/* Glowing Trajectory Line */}
                <path
                  d="M 0 65 Q 50 55, 100 48 T 200 28 T 300 10"
                  fill="none"
                  stroke="#0CC0FD"
                  strokeWidth="2.5"
                  className="drop-shadow-[0_0_8px_rgba(12,192,253,0.8)]"
                />
                {/* Active Peak Indicator */}
                <circle cx="300" cy="10" r="4" fill="#0CC0FD" />
                <circle cx="300" cy="10" r="8" fill="#0CC0FD" opacity="0.3" className="animate-ping" />
              </svg>
            </div>

            {/* Channels breakdown */}
            <div className="flex items-center justify-between font-mono text-[9px] text-tertiary-text border-t border-white/[0.04] pt-1">
              <span>GOOGLE ADS (54%)</span>
              <span>META ADS (34%)</span>
              <span>DIRECT (12%)</span>
            </div>
          </div>
        </div>

        {/* Live Attribution Bar */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono pt-2.5 border-t border-white/[0.06]">
          <span className="text-secondary-text">ATTRIBUTION: VERIFIED</span>
          <span className="text-emerald-400 font-semibold">-38% BLENDED CAC</span>
        </div>
      </div>
    ),
  },
  {
    id: "case-kroma-brand",
    categoryKey: "brand",
    number: "03",
    categoryLabel: "BRAND ARCHITECTURE",
    clientArchetype: "FinTech & Modern Commerce",
    title: "Kroma Design System — Cohesive Brand Identity",
    tagline: "Uncompromising visual identity and tokenized digital design system.",
    description:
      "Created a distinctive visual identity, bespoke typographic hierarchy, and an extensible design token system that scaled seamlessly across product interfaces and marketing touchpoints.",
    metrics: {
      primary: "100% Consistency",
      secondary: "180+ Reusable Tokens",
      badge: "3.2x Brand Recall",
    },
    deliverables: [
      "Brand Positioning",
      "Design Token System",
      "Space Grotesk + Inter",
      "Motion Guidelines",
    ],
    href: "/services/branding-identity",
    renderMockup: () => (
      <div className="relative w-full h-full bg-[#0B0E14] flex flex-col justify-between p-4 sm:p-5 select-none overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-12 -right-12 w-44 h-44 bg-violet/25 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] border border-white/[0.06] text-[11px] font-mono text-tertiary-text">
            <Layers className="w-3 h-3 text-cyan" />
            <span>tokens.kroma.studio</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-secondary-text">
            SYSTEM v2.4
          </span>
        </div>

        {/* Brand Specimen Board */}
        <div className="relative z-10 my-auto py-2 sm:py-3">
          <div className="relative w-full h-28 sm:h-32 rounded-lg border border-white/[0.08] bg-black/40 p-3 flex flex-col justify-between">
            {/* Typography Specimen */}
            <div className="flex items-baseline justify-between border-b border-white/[0.06] pb-2">
              <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                Kroma <span className="font-editorial italic font-normal text-cyan">Aa 72</span>
              </span>
              <span className="font-mono text-[10px] text-tertiary-text uppercase">
                Space Grotesk
              </span>
            </div>

            {/* Palette Swatches */}
            <div className="grid grid-cols-4 gap-2 py-1">
              <div className="rounded p-1 bg-[#08090B] border border-white/10 flex flex-col items-center">
                <span className="font-mono text-[8px] text-tertiary-text">#08090B</span>
              </div>
              <div className="rounded p-1 bg-[#0CC0FD] flex flex-col items-center">
                <span className="font-mono text-[8px] text-black font-bold">#0CC0FD</span>
              </div>
              <div className="rounded p-1 bg-[#3B0A6B] border border-white/10 flex flex-col items-center">
                <span className="font-mono text-[8px] text-white">#3B0A6B</span>
              </div>
              <div className="rounded p-1 bg-white flex flex-col items-center">
                <span className="font-mono text-[8px] text-black font-bold">#FFFFFF</span>
              </div>
            </div>

            {/* Token Chips */}
            <div className="flex items-center justify-between font-mono text-[9px] text-tertiary-text pt-1">
              <span>RADIUS: 24PX</span>
              <span>GRID: 12-COL</span>
              <span className="text-cyan font-semibold">180+ TOKENS</span>
            </div>
          </div>
        </div>

        {/* Live System Spec Bar */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono pt-2.5 border-t border-white/[0.06]">
          <span className="text-secondary-text">STATUS: DEPLOYED</span>
          <span className="text-cyan font-semibold">WCAG AAA COMPLIANT</span>
        </div>
      </div>
    ),
  },
  {
    id: "case-nexus-automation",
    categoryKey: "ai",
    number: "04",
    categoryLabel: "AI & WORKFLOW AUTOMATION",
    clientArchetype: "Enterprise Lead Generation",
    title: "Nexus AI — Automated WhatsApp Lead Pipeline",
    tagline: "Instant inquiry qualification, 24/7 responsiveness, and CRM sync.",
    description:
      "Engineered an automated customer conversation pipeline that qualifies inbound prospective clients via WhatsApp Cloud API in under 45 seconds and routes ready deals into CRM pipelines.",
    metrics: {
      primary: "< 45s Response",
      secondary: "+62% Qualified Leads",
      badge: "24/7 Autonomous Triage",
    },
    deliverables: [
      "Autonomous LLM Triage",
      "WhatsApp Cloud API",
      "HubSpot Integration",
      "Instant Lead Scoring",
    ],
    href: "/services/ai-workflow-automation",
    renderMockup: () => (
      <div className="relative w-full h-full bg-[#0B0E14] flex flex-col justify-between p-4 sm:p-5 select-none overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-10 -right-10 w-44 h-44 bg-cyan/15 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] border border-white/[0.06] text-[11px] font-mono text-tertiary-text">
            <MessageSquareCode className="w-3 h-3 text-cyan" />
            <span>whatsapp-cloud.nexus-ai</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ONLINE
          </span>
        </div>

        {/* Conversational Simulation Interface */}
        <div className="relative z-10 my-auto py-2 sm:py-3 space-y-2">
          {/* User Message */}
          <div className="flex items-start gap-2 max-w-[85%]">
            <div className="rounded-2xl rounded-tl-sm bg-white/[0.06] border border-white/[0.08] px-3 py-1.5 text-[11px] font-body text-secondary-text">
              Looking to scale our digital web platform and run acquisition campaigns.
            </div>
          </div>

          {/* AI Parser Chip */}
          <div className="flex items-center justify-center">
            <div className="px-2.5 py-0.5 rounded-full bg-cyan/10 border border-cyan/30 text-[9px] font-mono text-cyan flex items-center gap-1.5">
              <Zap className="w-2.5 h-2.5" />
              <span>INTENT: ENTERPRISE_GROWTH (99.4%)</span>
            </div>
          </div>

          {/* Agent Response */}
          <div className="flex items-start justify-end">
            <div className="rounded-2xl rounded-tr-sm bg-cyan/15 border border-cyan/30 px-3 py-1.5 text-[11px] font-body text-white max-w-[88%] shadow-[0_0_12px_rgba(12,192,253,0.15)]">
              Scope acknowledged. We’ve reserved your strategy consultation & routed your brief to our directors.
            </div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono pt-2.5 border-t border-white/[0.06]">
          <span className="text-secondary-text">CRM SYNC: INSTANT ✓</span>
          <span className="text-cyan font-semibold">&lt; 45S LEAD TTR</span>
        </div>
      </div>
    ),
  },
];

const CATEGORY_TABS: { key: ProjectCategory; label: string; count: number }[] = [
  { key: "all", label: "All Projects", count: 4 },
  { key: "web", label: "Web & 3D", count: 1 },
  { key: "ads", label: "Paid Advertising", count: 1 },
  { key: "brand", label: "Brand Identity", count: 1 },
  { key: "ai", label: "AI & Automation", count: 1 },
];

export const SelectedWork: React.FC = () => {
  const [activeCategory, setActiveCategory] = React.useState<ProjectCategory>("all");

  const filteredProjects = React.useMemo(() => {
    if (activeCategory === "all") return PROJECTS;
    return PROJECTS.filter((p) => p.categoryKey === activeCategory);
  }, [activeCategory]);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative z-20 w-full bg-[#08090B] py-12 sm:py-16 lg:py-20 border-t border-border-subtle/50"
    >
      <div className="container-fluid">
        {/* ─── SECTION HEADER ────────────────────────────────────── */}
        <ScrollReveal>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan shadow-[0_0_8px_#0CC0FD]" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                SELECTED WORK & DIGITAL EXPERIENCES
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              03 / PORTFOLIO ARCHIVE
            </span>
          </div>
        </ScrollReveal>

        {/* ─── TITLE & EDITORIAL SUBHEAD ────────────────────────── */}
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
              Good ideas deserve{" "}
              <span className="font-editorial italic font-normal text-cyan">
                exceptional execution
              </span>
              .
            </h2>
          </div>

          <div className="lg:col-span-4">
            <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
              Explore authentic capability cases spanning immersive 3D web engineering, full-funnel paid acquisition, and autonomous customer pipelines.
            </p>
          </div>
        </ScrollReveal>

        {/* ─── INTERACTIVE CATEGORY FILTER TABS ─────────────────── */}
        <ScrollReveal direction="up" delay={150} className="mb-8 sm:mb-10">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" role="tablist">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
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
                    0{tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* ─── 2x2 BALANCED HIGH-CRAFT SHOWCASE GRID ─────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {filteredProjects.map((project, idx) => (
            <ScrollReveal
              key={project.id}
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
                  {/* Top Mockup Preview Frame */}
                  <div className="w-full h-56 sm:h-64 rounded-xl border border-white/[0.08] overflow-hidden mb-6 group-hover:border-cyan/40 group-hover:shadow-[0_8px_32px_rgba(12,192,253,0.12)] transition-all duration-300">
                    {project.renderMockup()}
                  </div>

                  {/* Project Metadata & Impact Pill */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08] mb-5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-cyan">
                        {project.number}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-cyan" />
                      <span className="font-mono text-xs uppercase tracking-wider text-secondary-text">
                        {project.categoryLabel}
                      </span>
                    </div>

                    {/* Impact Metric Badge with Cyan Glow */}
                    <div className="px-3 py-1 rounded-full bg-cyan/10 border border-cyan/30 text-cyan font-mono text-xs font-semibold shadow-[0_0_12px_rgba(12,192,253,0.15)]">
                      {project.metrics.primary}
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary-text group-hover:text-white transition-colors leading-tight mb-2.5">
                    {project.title}
                  </h3>

                  <p className="font-body text-sm sm:text-[15px] text-cyan/90 font-medium leading-relaxed mb-3">
                    {project.tagline}
                  </p>

                  <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed mb-6">
                    {project.description}
                  </p>

                  {/* Capsule Pill Tags (Identical to Services Section Aesthetic) */}
                  <div className="flex flex-wrap items-center gap-2 mb-6">
                    {project.deliverables.map((pill) => (
                      <span
                        key={pill}
                        className="rounded-full px-3.5 py-1.5 font-mono text-xs border border-white/[0.08] bg-white/[0.03] text-secondary-text group-hover:border-cyan/20 group-hover:text-white transition-colors"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Action Link */}
                <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                  <span className="font-mono text-[11px] text-tertiary-text uppercase tracking-wider">
                    {project.metrics.badge}
                  </span>

                  <Link
                    href={project.href}
                    className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan hover:text-white transition-colors group/link"
                  >
                    <span>Explore Service Details</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </Link>
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          ))}
        </div>

        {/* ─── SECTION FOOTER & STRATEGIC CONSULTATION BANNER ─────── */}
        <div className="mt-10 sm:mt-12 p-6 sm:p-8 rounded-2xl liquid-glass border border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan" />
              <span className="font-mono text-xs uppercase tracking-wider text-primary-text font-bold">
                Client Confidentiality Respected
              </span>
            </div>
            <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed">
              Proprietary metrics and bespoke client architectures are shared under NDA. Live interactive prototypes and in-depth performance audits are presented during strategic consultations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan text-black font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-hover transition-all shadow-[0_0_20px_rgba(12,192,253,0.3)]"
            >
              <span>Discuss Your Project</span>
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
