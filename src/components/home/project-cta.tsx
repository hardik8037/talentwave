import * as React from "react";
import Link from "next/link";
import { ArrowRight, Mail, MessageSquare, Clock } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { CmsMappedSiteConfig, CmsPageBlockByType } from "@/lib/cms";
import { Button } from "@/components/ui/button";
import { LiquidGlassPanel, LiquidGlassBadge } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface ProjectCtaProps {
  section?: CmsPageBlockByType<"callToAction">;
  site?: CmsMappedSiteConfig;
}

export const ProjectCta: React.FC<ProjectCtaProps> = ({ section, site }) => {
  const email = site?.contact.email || siteConfig.contact.email;
  const consultationUrl =
    section?.secondaryButtonHref?.trim() ||
    site?.contact.consultationUrl ||
    siteConfig.contact.consultationUrl;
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
  const showContactMeta = section?.showContactMeta !== false;

  return (
    <section
      id="project-enquiry"
      aria-labelledby="cta-heading"
      className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/60 overflow-hidden"
    >
      {/* Background Ambience: Subtle Electric Cyan Glow at the bottom center */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-80 bg-[radial-gradient(ellipse_at_bottom,rgba(12,192,253,0.12)_0%,rgba(6,68,95,0.05)_45%,transparent_75%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10">
        <ScrollReveal direction="up" duration={700}>
          {/* Full-Width Refined Liquid Glass Enclosure (Premium Glass Tier) */}
          <LiquidGlassPanel
            variant="premium"
            glow={true}
            intensity="medium"
            className="max-w-4xl mx-auto p-6 sm:p-10 lg:p-12 text-center space-y-5 sm:space-y-6 rounded-2xl sm:rounded-3xl"
          >
          {/* Eyebrow / Agency Status */}
          <div>
            <LiquidGlassBadge variant="cyan" size="md">
              <span className="w-2 h-2 rounded-full bg-cyan animate-pulse inline-block" />
              <span>{badgeText}</span>
            </LiquidGlassBadge>
          </div>

          {/* Headline */}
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

          {/* Supporting Copy */}
          <p className="font-body text-secondary-text text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>

          {/* Action Buttons */}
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

            <Link href={consultationUrl} className="w-full sm:w-auto">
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
