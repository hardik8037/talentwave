"use client";

import * as React from "react";
import { Headphones, MessageCircle, Compass } from "lucide-react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import type { CmsPageBlockByType } from "@/lib/cms";

interface ContactNextStepsProps {
  section?: CmsPageBlockByType<"processSteps">;
}

interface NextStepItem {
  step: string;
  title: string;
  description: string;
  icon: React.ElementType;
}

const NEXT_STEPS: NextStepItem[] = [
  {
    step: "01",
    title: "We Listen",
    description: "We review your inquiry and understand what you're looking to achieve.",
    icon: Headphones,
  },
  {
    step: "02",
    title: "We Connect",
    description: "We get in touch to discuss your goals, challenges and requirements.",
    icon: MessageCircle,
  },
  {
    step: "03",
    title: "We Explore",
    description: "We identify how Talentwave Digital can help move your project forward.",
    icon: Compass,
  },
];

const STEP_ICONS: Record<string, React.ElementType> = {
  headphones: Headphones,
  "message-circle": MessageCircle,
  compass: Compass,
};

export const ContactNextSteps: React.FC<ContactNextStepsProps> = ({
  section,
}) => {
  const eyebrow =
    section?.eyebrow?.trim() || "PROCESS CLARITY // CLIENT ONBOARDING";
  const sectionTag = section?.sectionTag?.trim() || "NEXT STEPS";
  const customHeading = section?.sectionTitle?.trim();
  const description =
    section?.sectionDescription?.trim() ||
    "We respect your time. Here is our straightforward three-step onboarding process from your initial inquiry to project discovery.";
  const steps: NextStepItem[] =
    section?.steps && section.steps.length > 0
      ? section.steps.map((step, idx) => {
          const fallback = NEXT_STEPS[idx] ?? NEXT_STEPS[0];
          return {
            step: step.stepLabel?.trim() || String(idx + 1).padStart(2, "0"),
            title: step.title || fallback.title,
            description: step.description || fallback.description,
            icon:
              (step.iconKey && STEP_ICONS[step.iconKey]) ||
              fallback.icon ||
              Headphones,
          };
        })
      : NEXT_STEPS;

  return (
    <section
      aria-labelledby="next-steps-heading"
      className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        {/* Section Eyebrow Header */}
        <ScrollReveal direction="up" duration={500}>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/40 mb-8 sm:mb-12">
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

        {/* Narrative Headline */}
        <ScrollReveal direction="up" duration={600} delay={100}>
          <div className="max-w-3xl mb-12 sm:mb-16 space-y-3">
            <h2
              id="next-steps-heading"
              className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-primary-text leading-tight"
            >
              {!customHeading ||
              customHeading === "WHAT HAPPENS AFTER you reach out?" ? (
                <>
                  WHAT HAPPENS AFTER{" "}
                  <span className="font-editorial italic font-normal text-cyan">
                    you reach out
                  </span>
                  ?
                </>
              ) : (
                customHeading
              )}
            </h2>
            <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
              {description}
            </p>
          </div>
        </ScrollReveal>

        {/* 3-Step Process Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {steps.map((step, idx) => {
            const Icon = step.icon;

            return (
              <ScrollReveal
                key={step.step}
                direction="up"
                duration={650}
                delay={idx * 100}
              >
                <div className="group relative p-6 sm:p-8 rounded-2xl bg-surface/30 border border-white/[0.06] hover:border-cyan/35 hover:bg-white/[0.03] transition-all duration-300 h-full flex flex-col justify-between space-y-6">
                  {/* Overhead specular edge highlight */}
                  <div
                    className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    aria-hidden="true"
                  />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-cyan px-2.5 py-1 rounded-md bg-cyan/10 border border-cyan/25">
                        STEP {step.step}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-secondary-text group-hover:text-cyan group-hover:border-cyan/30 transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text group-hover:text-cyan transition-colors">
                      {step.title}
                    </h3>

                    <p className="font-body text-sm text-secondary-text leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.04] font-mono text-[11px] text-tertiary-text">
                    Phase {idx + 1} of 3
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

