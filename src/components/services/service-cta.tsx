import * as React from "react";
import Link from "next/link";
import { ArrowRight, MessageSquare, Mail, Clock } from "lucide-react";
import { siteConfig, type SiteConfig } from "@/config/site";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const ServiceCta: React.FC<{ serviceTitle?: string; site?: SiteConfig }> = ({
  serviceTitle,
  site = siteConfig,
}) => {
  return (
    <section
      id="service-cta"
      aria-labelledby="service-cta-heading"
      className="relative z-20 w-full bg-[#08090B] py-10 sm:py-14 border-t border-border-subtle/50 overflow-hidden"
    >
      {/* Background Ambience: Subtle Electric Cyan Glow at the bottom center */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-80 bg-[radial-gradient(ellipse_at_bottom,rgba(12,192,253,0.12)_0%,rgba(6,68,95,0.05)_45%,transparent_75%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10">
        <ScrollReveal direction="up" duration={700}>
          <LiquidGlassPanel
            variant="default"
            glow={true}
            intensity="high"
            className="max-w-4xl mx-auto p-6 sm:p-10 lg:p-12 text-center space-y-6 sm:space-y-8 rounded-2xl sm:rounded-3xl"
          >
            {/* Status Eyebrow */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-cyan/30 bg-[#08090B]/80 text-xs font-mono text-cyan">
              <span className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
              <span className="tracking-wider uppercase font-semibold">
                {serviceTitle ? `${serviceTitle} Consultation` : "Open for New Client Inquiries"}
              </span>
            </div>

            {/* Prompt Required Headline */}
            <h2
              id="service-cta-heading"
              className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-text leading-[1.05]"
            >
              Ready to move your{" "}
              <span className="font-editorial italic font-normal text-cyan">
                business forward
              </span>
              ?
            </h2>

            {/* Prompt Required Supporting Copy */}
            <p className="font-body text-secondary-text text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Tell us what you are looking to achieve. Let&apos;s discuss how we can help.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 sm:pt-4">
              <Link href="/contact" className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto px-8"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Discuss Your Project
                </Button>
              </Link>

              <Link href={site.contact.consultationUrl} className="w-full sm:w-auto">
                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto px-8"
                  leftIcon={<MessageSquare className="w-4 h-4 text-cyan" />}
                >
                  Book a Consultation
                </Button>
              </Link>
            </div>

            {/* Direct Communication Channels */}
            <div className="pt-6 sm:pt-8 border-t border-white/[0.08] flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs font-mono text-secondary-text">
              <a
                href={site.contact.emailLink}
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
          </LiquidGlassPanel>
        </ScrollReveal>
      </div>
    </section>
  );
};

