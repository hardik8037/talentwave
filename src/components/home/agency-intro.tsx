import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Target, Sparkles, TrendingUp } from "lucide-react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import type { CmsPageBlockByType } from "@/lib/cms";

interface AgencyIntroProps {
  section?: CmsPageBlockByType<"featureGrid">;
}

const DEFAULT_PILLARS = [
  {
    stepLabel: "01 // ATTRACT",
    title: "Targeted Visibility",
    description:
      "Search engine optimization and performance advertising designed to put your brand in front of high-intent customers when it matters most.",
    iconKey: "target",
  },
  {
    stepLabel: "02 // ENGAGE",
    title: "Creative Authority",
    description:
      "Memorable brand identities, high-conversion websites, and compelling creative content that differentiate your business from competitors.",
    iconKey: "sparkles",
  },
  {
    stepLabel: "03 // SCALE",
    title: "Operational Growth",
    description:
      "Marketing automation, CRM pipelines, and data-driven optimizations that save time and build repeatable customer acquisition systems.",
    iconKey: "trending-up",
  },
];

function renderPillarIcon(iconKey?: string | null, index = 0) {
  if (iconKey === "sparkles" || (!iconKey && index === 1)) {
    return (
      <div className="w-10 h-10 rounded-xl border border-[#087EAA]/30 bg-[#08090B]/60 flex items-center justify-center text-[#087EAA]">
        <Sparkles className="w-5 h-5" />
      </div>
    );
  }
  if (iconKey === "trending-up" || (!iconKey && index === 2)) {
    return (
      <div className="w-10 h-10 rounded-xl border border-[#176B91]/30 bg-[#08090B]/60 flex items-center justify-center text-[#176B91]">
        <TrendingUp className="w-5 h-5" />
      </div>
    );
  }
  return (
    <div className="w-10 h-10 rounded-xl border border-cyan/20 bg-[#08090B]/60 flex items-center justify-center text-cyan">
      <Target className="w-5 h-5" />
    </div>
  );
}

export const AgencyIntro: React.FC<AgencyIntroProps> = ({ section }) => {
  const eyebrow =
    section?.eyebrow?.trim() || "INDEPENDENT DIGITAL MARKETING AGENCY";
  const sectionTag = section?.sectionTag?.trim() || "01 / INTRODUCTION";
  const sectionDescription =
    section?.sectionDescription?.trim() ||
    "We help businesses build a stronger online presence through digital marketing, creative content, websites and automation. From attracting new customers to improving customer communication, we bring the right services together to help brands grow.";
  const linkLabel = section?.primaryLinkLabel?.trim() || "About Our Approach";
  const linkHref = section?.primaryLinkHref?.trim() || "/about";
  const pillars =
    section?.items && section.items.length > 0 ? section.items : DEFAULT_PILLARS;
  const customTitle = section?.sectionTitle?.trim();

  return (
    <section
      id="agency-intro"
      aria-labelledby="agency-intro-heading"
      className="relative z-20 w-full bg-[#08090B] pt-6 sm:pt-8 lg:pt-10 pb-10 sm:pb-14 lg:pb-16 overflow-hidden"
    >
      <div className="container-fluid relative z-10">
        <ScrollReveal>
          {/* Eyebrow & Index Marker (Clean borderless editorial presentation) */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 sm:pb-4">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                {eyebrow}
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              {sectionTag}
            </span>
          </div>
        </ScrollReveal>

        {/* Primary Statement: Wide Fluid Editorial Composition */}
        <div className="pt-6 sm:pt-8 lg:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 xl:gap-20 items-start">
          {/* Left Column: Monumental Headline with Balanced Typography */}
          <ScrollReveal direction="up" delay={100} className="lg:col-span-7 xl:col-span-8 space-y-6">
            <h2
              id="agency-intro-heading"
              className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight text-primary-text leading-[1.04]"
            >
              {!customTitle ||
              customTitle ===
                "We help brands get noticed, grow faster, and stay ahead." ? (
                <>
                  We help brands{" "}
                  <span className="font-editorial italic font-normal text-cyan">
                    get noticed
                  </span>
                  , grow faster, and{" "}
                  <span className="text-white relative inline-block">
                    stay ahead
                    <span className="absolute bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan via-cyan/60 to-transparent" />
                  </span>
                  .
                </>
              ) : (
                customTitle
              )}
            </h2>
          </ScrollReveal>

          {/* Right Column: Editorial Paragraph & Direct Agency Link */}
          <ScrollReveal direction="up" delay={200} className="lg:col-span-5 xl:col-span-4 space-y-8 lg:pt-3">
            <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl leading-relaxed">
              {sectionDescription}
            </p>

            <div>
              <Link
                href={linkHref}
                className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan hover:text-white transition-colors"
              >
                <span>{linkLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </ScrollReveal>
        </div>

        {/* Strategic Pillars: Three Selective Liquid Glass Panels */}
        <div className="mt-8 sm:mt-10 lg:mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {pillars.map((item, idx) => (
            <ScrollReveal
              key={item.title}
              direction="up"
              delay={(idx + 1) * 100}
              className="liquid-glass-interactive rounded-2xl p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center justify-between text-secondary-text">
                {renderPillarIcon(item.iconKey, idx)}
                <span className="font-mono text-xs text-tertiary-text">
                  {item.stepLabel || `0${idx + 1}`}
                </span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text leading-snug">
                {item.title}
              </h3>
              <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                {item.description}
              </p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
