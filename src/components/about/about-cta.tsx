"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, MessageSquare, Mail, Clock } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { CmsMappedSiteConfig, CmsPageBlockByType } from "@/lib/cms";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface AboutCtaProps {
  section?: CmsPageBlockByType<"callToAction">;
  site?: CmsMappedSiteConfig;
}

export const AboutCta: React.FC<AboutCtaProps> = ({ section, site }) => {
  const email = site?.contact.email || siteConfig.contact.email;
  const badgeText =
    section?.badgeText?.trim() || "Client Intake // Open for Inquiries";
  const customHeading = section?.heading?.trim();
  const description =
    section?.description?.trim() ||
    "Have a business to grow, a brand to build or an idea worth bringing to life? Let's talk.";
  const primaryLabel = section?.buttonLabel?.trim() || "Start a Conversation";
  const primaryHref = section?.buttonHref?.trim() || "/contact";
  const secondaryLabel =
    section?.secondaryButtonLabel?.trim() || "Explore Capabilities";
  const secondaryHref = section?.secondaryButtonHref?.trim() || "/services";
  const showContactMeta = section?.showContactMeta !== false;

  return (
    <section
      id="about-cta"
      aria-labelledby="about-cta-heading"
      className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-t border-border-subtle/50 overflow-hidden"
    >
      {/* Background Ambience: Subtle Electric Cyan & Violet Glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-80 bg-[radial-gradient(ellipse_at_bottom,rgba(12,192,253,0.14)_0%,rgba(59,10,107,0.08)_50%,transparent_75%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10">
        <ScrollReveal direction="up" duration={700}>
          <LiquidGlassPanel
            variant="default"
            glow={true}
            intensity="high"
            className="max-w-4xl mx-auto p-6 sm:p-12 lg:p-14 text-center space-y-6 sm:space-y-8 rounded-2xl sm:rounded-3xl border border-white/[0.12] bg-[#0A0D12]/95"
          >
            {/* Status Eyebrow Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-cyan/30 bg-[#08090B]/80 text-xs font-mono text-cyan">
              <span className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
              <span className="tracking-wider uppercase font-semibold">
                {badgeText}
              </span>
            </div>

            {/* Main CTA Headline */}
            <h2
              id="about-cta-heading"
              className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-primary-text leading-[1.05]"
            >
              {!customHeading || customHeading === "LET'S BUILD what's next." ? (
                <>
                  LET&apos;S BUILD{" "}
                  <span className="font-editorial italic font-normal text-cyan">
                    what&apos;s next
                  </span>
                  .
                </>
              ) : (
                customHeading
              )}
            </h2>

            {/* Supporting Copy */}
            <p className="font-body text-secondary-text text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              {description}
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 sm:pt-4">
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

              <Link href={secondaryHref} className="w-full sm:w-auto">
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto px-8"
                  leftIcon={<MessageSquare className="w-4 h-4 text-cyan" />}
                >
                  {secondaryLabel}
                </Button>
              </Link>
            </div>

            {/* Direct Communication Channels */}
            {showContactMeta ? (
              <div className="pt-6 sm:pt-8 border-t border-white/[0.08] flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs font-mono text-secondary-text">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 hover:text-cyan transition-colors"
                >
                  <Mail className="w-4 h-4 text-cyan" />
                  <span>{email}</span>
                </a>

                <div className="inline-flex items-center gap-2 text-tertiary-text">
                  <Clock className="w-4 h-4 text-secondary-text" />
                  <span>Response within 24 hours</span>
                </div>
              </div>
            ) : null}
          </LiquidGlassPanel>
        </ScrollReveal>
      </div>
    </section>
  );
};

