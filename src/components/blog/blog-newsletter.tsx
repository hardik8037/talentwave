"use client";

import * as React from "react";
import Link from "next/link";
import { Mail, Sparkles, ArrowRight, Info } from "lucide-react";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import type { CmsPageBlockByType } from "@/lib/cms";

interface BlogNewsletterProps {
  section?: CmsPageBlockByType<"newsletterSection">;
}

/**
 * Renders the blog newsletter callout while preserving its honest inactive state
 * until a verified email integration is connected.
 */
export const BlogNewsletter: React.FC<BlogNewsletterProps> = ({ section }) => {
  const badgeText = section?.badgeText?.trim() || "EDITORIAL DISPATCHES // BI-WEEKLY";
  const customHeading = section?.heading?.trim();
  const description =
    section?.description?.trim() ||
    "Get useful perspectives on digital marketing, technology and creative growth.";
  const emailPlaceholder =
    section?.emailPlaceholder?.trim() || "Newsletter subscriptions launching soon";
  const submitLabel = section?.submitLabel?.trim() || "Coming Soon";
  const privacyNote =
    section?.privacyNote?.trim() ||
    "Newsletter subscriptions are currently inactive while email delivery integration is finalized.";
  const isEnabled = section?.isSubscriptionEnabled === true;

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="w-full py-16 sm:py-24 border-t border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        <ScrollReveal direction="up" duration={700}>
          <LiquidGlassPanel
            variant="premium"
            glow={true}
            intensity="high"
            className="p-8 sm:p-12 lg:p-16 relative overflow-hidden"
          >
            {/* Ambient Background Glow */}
            <div
              className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-cyan/10 blur-3xl pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan/10 border border-cyan/25 text-cyan font-mono text-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{badgeText}</span>
              </div>

              {/* Headline */}
              <h2
                id="newsletter-heading"
                className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-primary-text leading-tight"
              >
                {!customHeading ||
                customHeading === "GOOD IDEAS DESERVE YOUR inbox." ? (
                  <>
                    GOOD IDEAS DESERVE YOUR{" "}
                    <span className="font-editorial italic font-normal text-cyan">
                      inbox
                    </span>
                    .
                  </>
                ) : (
                  customHeading
                )}
              </h2>

              {/* Supporting Copy */}
              <p className="font-body text-secondary-text text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
                {description}
              </p>

              {/* Inactive Subscription State (no fake simulated subscribe flow) */}
              <div className="pt-2 max-w-lg mx-auto space-y-4">
                <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                  <div className="relative grow">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-tertiary-text">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      disabled
                      readOnly
                      value=""
                      placeholder={emailPlaceholder}
                      aria-label="Work Email Address (Inactive)"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface/50 border border-white/[0.08] text-tertiary-text placeholder:text-tertiary-text/80 text-sm font-body cursor-not-allowed opacity-75"
                    />
                  </div>

                  <Link
                    href="/contact"
                    className="px-6 py-3 rounded-xl bg-white/[0.06] border border-white/[0.12] text-cyan hover:bg-cyan/15 hover:border-cyan/40 font-display text-sm font-bold transition-all flex items-center justify-center gap-2 shrink-0"
                  >
                    <span>{isEnabled ? submitLabel : "Contact Editorial Team"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="inline-flex items-center justify-center gap-2 text-xs font-mono text-secondary-text/90 bg-white/[0.03] border border-white/[0.08] rounded-lg px-3.5 py-2">
                  <Info className="w-3.5 h-3.5 text-cyan shrink-0" />
                  <span>{privacyNote}</span>
                </div>
              </div>
            </div>
          </LiquidGlassPanel>
        </ScrollReveal>
      </div>
    </section>
  );
};
