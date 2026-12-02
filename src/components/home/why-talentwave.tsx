import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import type { CmsPageBlockByType } from "@/lib/cms";

interface WhyTalentwaveProps {
  section?: CmsPageBlockByType<"principleRows">;
}

interface WhyPrinciple {
  num: string;
  title: string;
  statement: string;
  details: string;
}

const PRINCIPLES: WhyPrinciple[] = [
  {
    num: "01",
    title: "Connected marketing services",
    statement: "No disconnected silos. Everything works together.",
    details:
      "When your SEO, advertising, website and automation share the same strategy, your customer acquisition becomes more efficient and predictable.",
  },
  {
    num: "02",
    title: "Creative work with business purpose",
    statement: "Design that looks great and actually converts.",
    details:
      "We design creative assets, video content and brand identities with a clear objective: to capture attention, build trust, and encourage customer action.",
  },
  {
    num: "03",
    title: "Websites designed for real customers",
    statement: "Fast, clear and built around user experience.",
    details:
      "Your website should make it effortless for visitors to find what they need, understand your value, and take the next step without frustration.",
  },
  {
    num: "04",
    title: "Automation that saves time",
    statement: "Smart systems that handle repetitive tasks.",
    details:
      "Automated WhatsApp messaging, email responses, and CRM integrations ensure potential customers get fast replies while your team focuses on growth.",
  },
  {
    num: "05",
    title: "Continuous performance improvement",
    statement: "Data-informed refinements over time.",
    details:
      "We review performance metrics, test landing pages, and refine ad targeting on an ongoing basis to help your marketing return compound over time.",
  },
];

export const WhyTalentwave: React.FC<WhyTalentwaveProps> = ({ section }) => {
  const eyebrow = section?.eyebrow?.trim() || "WHY PARTNER WITH US";
  const sectionTag = section?.sectionTag?.trim() || "05 / THE DIFFERENCE";
  const customHeading = section?.heading?.trim();
  const description =
    section?.description?.trim() ||
    "Digital marketing works better when the right people, creative thinking and technology work together.";

  const principles: WhyPrinciple[] =
    section?.items && section.items.length > 0
      ? section.items.map((item, idx) => ({
          num: item.stepLabel?.trim() || String(idx + 1).padStart(2, "0"),
          title: item.title,
          statement: item.statement?.trim() || item.tag?.trim() || "",
          details: item.description,
        }))
      : PRINCIPLES;

  return (
    <section
      id="why-talentwave"
      aria-labelledby="why-heading"
      className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/50"
    >
      <div className="container-fluid">
        <ScrollReveal>
          {/* Section Header */}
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

        <ScrollReveal direction="up" delay={100} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-14 items-start mb-8 sm:mb-10">
          <div className="lg:col-span-8">
            <h2
              id="why-heading"
              className="font-display text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-primary-text leading-[1.08]"
            >
              {!customHeading ||
              customHeading === "One team. A clearer way to grow." ? (
                <>
                  One team. A{" "}
                  <span className="font-editorial italic font-normal text-cyan">
                    clearer way to grow
                  </span>
                  .
                </>
              ) : (
                customHeading
              )}
            </h2>
          </div>

          <div className="lg:col-span-4 lg:pt-3">
            <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
              {description}
            </p>
          </div>
        </ScrollReveal>

        {/* Distinct Editorial Matrix: Staggered Full-Width Row Grid */}
        <div className="space-y-4">
          {principles.map((item, idx) => (
            <ScrollReveal key={item.num} direction="up" delay={idx * 70}>
              <LiquidGlassPanel
                as="article"
                variant="interactive"
                className="p-6 sm:p-8 transition-all duration-300 group"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                  {/* Number & Check Indicator */}
                  <div className="lg:col-span-2 flex items-center gap-4">
                    <span className="font-mono text-2xl sm:text-3xl font-bold text-tertiary-text group-hover:text-cyan transition-colors">
                      {item.num}
                    </span>
                    <div className="w-8 h-8 rounded-full liquid-glass-cyan flex items-center justify-center text-cyan shadow-[0_0_12px_rgba(12,192,253,0.25)]">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Principle Title & Statement */}
                  <div className="lg:col-span-5 space-y-1.5">
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text group-hover:text-white transition-colors">
                      {item.title}
                    </h3>
                    <p className="font-mono text-xs uppercase tracking-wider text-cyan">
                      {item.statement}
                    </p>
                  </div>

                  {/* Practical Details */}
                  <div className="lg:col-span-5">
                    <p className="font-body text-sm sm:text-[15px] text-secondary-text leading-relaxed">
                      {item.details}
                    </p>
                  </div>
                </div>
              </LiquidGlassPanel>
            </ScrollReveal>
          ))}
        </div>

        {/* Section Footer */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-border-subtle/40">
          <p className="font-body text-xs sm:text-sm text-secondary-text">
            We work with ambitious businesses ready to invest in serious, long-term digital growth.
          </p>

          <Link
            href="/about"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan hover:text-white transition-colors shrink-0"
          >
            <span>Learn More About Us</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};
