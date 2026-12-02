"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { cn } from "@/lib/utils";
import type { CmsPageBlockByType } from "@/lib/cms";

interface ServiceCategory {
  id: string;
  number: string;
  tagline: string;
  title: string;
  description: string;
  services: string[];
  impact: string;
  pillars: string[];
  href: string;
}

const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "digital-marketing-seo",
    number: "01",
    tagline: "SEARCH & REACH",
    title: "Digital Marketing & SEO",
    description:
      "We improve search visibility and organic reach through technical optimization, structural content strategy, and authoritative search placement that brings consistent customer traffic.",
    services: [
      "Search Engine Optimization",
      "Technical SEO",
      "Content Strategy",
      "Organic Growth",
    ],
    impact: "Engineered for compounding organic pipeline and market authority.",
    pillars: [
      "Technical Crawl & Core Web Vitals",
      "High-Intent Keyword Matrix",
      "Editorial Authority Content Engine",
      "Continuous Ranking & Conversion Governance",
    ],
    href: "/services/seo-search-growth",
  },
  {
    id: "paid-advertising",
    number: "02",
    tagline: "TARGETING & SCALE",
    title: "Paid Advertising",
    description:
      "We design and manage high-intent paid campaigns across Google and Meta, focusing on measurable customer acquisition, cost efficiency, and predictable returns on ad spend.",
    services: [
      "Google Ads",
      "Meta Ads",
      "Campaign Management",
      "Performance Marketing",
    ],
    impact: "Structured for capital efficiency, low acquisition cost, and compounding ROAS.",
    pillars: [
      "High-Intent Google Ads Architecture",
      "Meta Creative Funnel Optimization",
      "Real-Time CAC & ROAS Analytics",
      "Audience Segmentation & Retargeting",
    ],
    href: "/services/performance-marketing",
  },
  {
    id: "web-design-dev",
    number: "03",
    tagline: "CREATIVE & ENGINEERING",
    title: "Website Design & Development",
    description:
      "We create high-speed, mobile-friendly websites and landing pages that showcase your brand, guide visitors seamlessly, and maximize commercial conversions.",
    services: [
      "Website Strategy",
      "UI/UX Design",
      "Website Development",
      "Conversion Optimization",
    ],
    impact: "Built to elevate brand authority and maximize visitor-to-lead conversion.",
    pillars: [
      "Sub-Second Next.js Performance",
      "Conversion Rate Architecture",
      "Liquid Glass Design Systems",
      "Mobile Fluidity & Accessibility",
    ],
    href: "/services/web-development",
  },
  {
    id: "branding-creative",
    number: "04",
    tagline: "IDENTITY & POSITIONING",
    title: "Branding & Creative",
    description:
      "We craft distinct visual identities, creative direction, commercial video, and social media content that communicate what makes your business unique.",
    services: [
      "Brand Identity",
      "Creative Direction",
      "Social Media Marketing",
      "Video Marketing",
    ],
    impact: "Designed to build enduring market perception and premium brand trust.",
    pillars: [
      "Distinct Visual Brand Guidelines",
      "Positioning & Narrative Strategy",
      "High-Craft Commercial Production",
      "Multi-Platform Editorial Assets",
    ],
    href: "/services/branding-identity",
  },
  {
    id: "ai-automation",
    number: "05",
    tagline: "SYSTEMS & WORKFLOWS",
    title: "AI & Marketing Automation",
    description:
      "We deploy intelligent chatbots, WhatsApp automated messaging, and CRM workflows that handle inbound inquiries 24/7, route leads, and save your team valuable hours.",
    services: [
      "AI Chatbots",
      "WhatsApp Automation",
      "CRM Automation",
      "Workflow Automation",
    ],
    impact: "Replaces repetitive manual tasks with 24/7 autonomous intelligence.",
    pillars: [
      "Inbound Lead Qualification Bots",
      "Direct Conversational Funnels",
      "CRM Pipeline Sync & Routing",
      "End-to-End Operational Efficiency",
    ],
    href: "/services/ai-workflow-automation",
  },
  {
    id: "social-media-marketing",
    number: "06",
    tagline: "DISTRIBUTION & COMMUNITY",
    title: "Social Media Marketing",
    description:
      "Strategic content distribution, active community engagement, and consistent visual presence that connects with your audience across LinkedIn and key digital platforms.",
    services: [
      "Social Strategy",
      "Organic Distribution",
      "Community Building",
      "Executive Branding",
    ],
    impact: "Cultivates active brand communities, compounding reach, and organic authority.",
    pillars: [
      "Platform-Specific Content Calendars",
      "Visual Asset Design & Formatting",
      "Executive LinkedIn Ghostwriting",
      "Monthly Growth & Engagement Analytics",
    ],
    href: "/services/social-media-marketing",
  },
];

interface ServiceFlipCardProps {
  category: ServiceCategory;
  isMobileCarousel?: boolean;
}

const ServiceFlipCard: React.FC<ServiceFlipCardProps> = ({
  category,
  isMobileCarousel = false,
}) => {
  const [isFlipped, setIsFlipped] = React.useState(false);

  return (
    <div
      className={cn(
        "flip-card-perspective w-full select-none cursor-pointer",
        isMobileCarousel ? "h-[385px]" : "h-[420px] lg:h-[420px]"
      )}
      onClick={() => setIsFlipped((prev) => !prev)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsFlipped((prev) => !prev);
        }
      }}
      tabIndex={0}
      role="region"
      aria-label={`${category.title} service card. Hover or press Enter to flip for details.`}
    >
      <div
        className={cn(
          "flip-card-inner rounded-2xl",
          isFlipped && "is-flipped"
        )}
      >
        {/* FRONT FACE (Readable, Spacious Typography with Capsule Pill Tags matching sample screenshot) */}
        <div className="flip-card-front liquid-glass p-5 sm:p-6 lg:p-7 flex flex-col justify-between border border-white/[0.10] hover:border-cyan/40 transition-colors shadow-[0_16px_40px_-10px_rgba(0,0,0,0.6)] group">
          {/* Top Specular Edge Highlight */}
          <div
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          <div className="space-y-2.5 sm:space-y-3.5">
            {/* Step Number & Tagline */}
            <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-white/[0.08]">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-cyan">
                {category.number}
              </span>
              <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-secondary-text font-medium">
                {category.tagline}
              </span>
            </div>

            {/* Stage / Service Title */}
            <h3 className="font-display text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-primary-text group-hover:text-white transition-colors leading-snug">
              {category.title}
            </h3>

            {/* Description (FULL content, NO truncation/line-clamp, highly readable) */}
            <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed">
              {category.description}
            </p>

            {/* Capsule Pill Tags */}
            <div className="pt-2 sm:pt-2.5 border-t border-white/[0.08]">
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {category.services.map((item) => (
                  <span
                    key={item}
                    className="px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono liquid-glass-subtle text-secondary-text border border-white/[0.12] group-hover:border-cyan/35 group-hover:text-primary-text group-hover:bg-cyan/[0.05] transition-all select-none"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Action Link */}
          <div className="pt-2.5 sm:pt-3 border-t border-white/[0.06] flex items-center justify-between text-cyan">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider">
              Explore Practice
            </span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>

        {/* BACK FACE (Detailed Execution Pillars & Direct Action) */}
        <div className="flip-card-back liquid-glass-premium p-5 sm:p-6 lg:p-7 flex flex-col justify-between border border-cyan/40 shadow-[0_0_32px_-4px_rgba(12,192,253,0.18)]">
          {/* Cyan Specular Highlight */}
          <div
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan to-transparent pointer-events-none"
            aria-hidden="true"
          />

          <div className="space-y-2.5 sm:space-y-3.5">
            {/* Back Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08]">
              <span className="font-mono text-xs font-bold text-cyan tracking-wider uppercase">
                {category.number} • METHODOLOGY
              </span>
              <span className="font-mono text-[10px] sm:text-xs text-secondary-text uppercase tracking-wider font-medium">
                {category.tagline}
              </span>
            </div>

            {/* Strategic Outcome / Impact */}
            <div>
              <span className="font-display text-xs sm:text-sm font-semibold text-primary-text leading-snug block">
                {category.impact}
              </span>
            </div>

            {/* 4 Execution Pillars with Icons */}
            <div className="space-y-2 pt-0.5">
              {category.pillars.map((pillar) => (
                <div key={pillar} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan shrink-0 mt-0.5" />
                  <span className="font-body text-xs sm:text-[13px] text-secondary-text leading-tight">
                    {pillar}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Service Action Link */}
          <div className="pt-2.5 border-t border-white/[0.08]">
            <Link
              href={category.href}
              onClick={(e) => e.stopPropagation()}
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-3.5 rounded-xl liquid-glass-cyan text-xs font-mono font-semibold uppercase tracking-wider text-cyan hover:text-white hover:bg-cyan/20 transition-all border border-cyan/40 shadow-[0_0_12px_rgba(12,192,253,0.2)]"
            >
              <span>View Full Service Details</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ServicesOverviewProps {
  section?: CmsPageBlockByType<"featureGrid">;
}

export const ServicesOverview: React.FC<ServicesOverviewProps> = ({
  section,
}) => {
  const categories: ServiceCategory[] = React.useMemo(() => {
    if (!section?.items || section.items.length === 0) {
      return SERVICE_CATEGORIES;
    }
    return section.items.map((item, idx) => {
      const fallback = SERVICE_CATEGORIES[idx] ?? SERVICE_CATEGORIES[0];
      const highlightLabels = (item.highlights ?? [])
        .map((h) => h.label)
        .filter(Boolean);
      return {
        id: item.id || fallback.id || `category-${idx}`,
        number: item.stepLabel?.trim() || String(idx + 1).padStart(2, "0"),
        tagline: item.tag?.trim() || fallback.tagline,
        title: item.title || fallback.title,
        description: item.description || fallback.description,
        services:
          fallback.services.length > 0 ? fallback.services : highlightLabels,
        impact: item.businessImpact?.trim() || fallback.impact,
        pillars:
          highlightLabels.length > 0 ? highlightLabels : fallback.pillars,
        href: item.href?.trim() || fallback.href,
      };
    });
  }, [section]);

  const eyebrow = section?.eyebrow?.trim() || "OUR CORE SERVICES";
  const sectionTag = section?.sectionTag?.trim() || "02 / WHAT WE DO";
  const customTitle = section?.sectionTitle?.trim();
  const description =
    section?.sectionDescription?.trim() ||
    "From reaching the right audience to building a stronger digital presence, we bring the services businesses need together.";
  const linkLabel =
    section?.primaryLinkLabel?.trim() || "View All Capabilities";
  const linkHref = section?.primaryLinkHref?.trim() || "/services";

  const [activeIndex, setActiveIndex] = React.useState(0);
  const carouselRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  // Smooth scroll to a specific card in mobile carousel
  const scrollToIndex = (index: number) => {
    const cardEl = cardRefs.current[index];
    if (cardEl && carouselRef.current) {
      cardEl.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
      setActiveIndex(index);
    }
  };

  // Update active index on scroll
  const handleScroll = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const scrollLeft = container.scrollLeft;
    const firstCard = cardRefs.current[0];
    const cardWidth = firstCard ? firstCard.offsetWidth + 16 : 300;
    const newIndex = Math.min(
      categories.length - 1,
      Math.max(0, Math.round(scrollLeft / cardWidth))
    );
    if (newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/50"
    >
      <div className="container-fluid">
        <ScrollReveal>
          {/* Section Header: Wide Editorial Layout */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-6 sm:mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                {eyebrow}
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              {sectionTag}
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={100} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-14 items-end mb-8 sm:mb-10">
          <div className="lg:col-span-8">
            <h2
              id="services-heading"
              className="font-display text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-primary-text leading-[1.08]"
            >
              {!customTitle ||
              customTitle === "Connected capabilities built for growth." ||
              customTitle ===
                "Everything your business needs to grow online." ? (
                <>
                  Everything your business needs to{" "}
                  <span className="font-editorial italic font-normal text-cyan">
                    grow online
                  </span>
                  .
                </>
              ) : (
                customTitle
              )}
            </h2>
          </div>

          <div className="lg:col-span-4">
            <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
              {description}
            </p>
          </div>
        </ScrollReveal>

        {/* ─── MOBILE CAROUSEL ONLY FOR MOBILE VIEW (< md) ─── */}
        <div className="md:hidden">
          <div
            ref={carouselRef}
            onScroll={handleScroll}
            className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 pt-1 px-1 touch-pan-x [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            style={{ scrollSnapType: "x mandatory" }}
          >
            {categories.map((cat, idx) => (
              <div
                key={cat.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="w-[85vw] max-w-[325px] shrink-0 snap-center"
              >
                <ServiceFlipCard category={cat} isMobileCarousel />
              </div>
            ))}
          </div>

          {/* Carousel Pagination & Indicator Controls */}
          <div className="flex items-center justify-between pt-3 px-1">
            {/* Active Card Counter */}
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="font-bold text-cyan">
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              <span className="text-tertiary-text">/</span>
              <span className="text-secondary-text">
                {String(categories.length).padStart(2, "0")}
              </span>
            </div>

            {/* Pagination Dots */}
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Services carousel pagination">
              {categories.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  onClick={() => scrollToIndex(idx)}
                  aria-label={`Go to service ${idx + 1}`}
                  aria-selected={activeIndex === idx}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                    activeIndex === idx
                      ? "w-6 bg-cyan shadow-[0_0_8px_rgba(12,192,253,0.5)]"
                      : "w-1.5 bg-white/20 hover:bg-white/40"
                  )}
                />
              ))}
            </div>

            {/* Next / Previous Arrow Navigation Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToIndex(Math.max(0, activeIndex - 1))}
                disabled={activeIndex === 0}
                aria-label="Previous service"
                className="p-1.5 rounded-full liquid-glass-subtle text-secondary-text hover:text-white disabled:opacity-25 disabled:pointer-events-none transition-colors border border-white/10 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToIndex(Math.min(categories.length - 1, activeIndex + 1))}
                disabled={activeIndex === categories.length - 1}
                aria-label="Next service"
                className="p-1.5 rounded-full liquid-glass-subtle text-secondary-text hover:text-white disabled:opacity-25 disabled:pointer-events-none transition-colors border border-white/10 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ─── DESKTOP / TABLET GRID (hidden md:grid md:grid-cols-2 lg:grid-cols-3) ─── */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {categories.map((cat, idx) => (
            <ScrollReveal
              key={cat.id}
              direction="up"
              delay={idx * 70}
              className="w-full"
            >
              <ServiceFlipCard category={cat} />
            </ScrollReveal>
          ))}
        </div>

        {/* Section Bottom Summary */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-border-subtle/40">
          <p className="font-body text-xs sm:text-sm text-secondary-text">
            Looking for an integrated marketing roadmap? We combine these disciplines into one unified strategy.
          </p>

          <Link
            href={linkHref}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan hover:text-white transition-colors shrink-0"
          >
            <span>{linkLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};
