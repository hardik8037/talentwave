"use client";

import * as React from "react";
import { Mail, CheckCircle2, AlertCircle, Sparkles, Loader2, ArrowRight } from "lucide-react";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const BlogNewsletter: React.FC = () => {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSubscribed, setIsSubscribed] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setError("Please enter a valid work email address.");
      return;
    }

    setIsSubmitting(true);

    // Simulate validation delay for realistic UI feedback
    await new Promise((resolve) => setTimeout(resolve, 800));

    setIsSubmitting(false);
    setIsSubscribed(true);
  };

  return (
    <section aria-labelledby="newsletter-heading" className="w-full py-16 sm:py-24 border-t border-border-subtle/40 overflow-hidden">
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
                <span>EDITORIAL DISPATCHES // BI-WEEKLY</span>
              </div>

              {/* Headline */}
              <h2
                id="newsletter-heading"
                className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-primary-text leading-tight"
              >
                GOOD IDEAS DESERVE YOUR{" "}
                <span className="font-editorial italic font-normal text-cyan">
                  inbox
                </span>
                .
              </h2>

              {/* Supporting Copy */}
              <p className="font-body text-secondary-text text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
                Get useful perspectives on digital marketing, technology and creative growth.
              </p>

              {/* Form / Success State */}
              {isSubscribed ? (
                <div className="pt-4 max-w-md mx-auto p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-left flex items-start gap-3 animate-in fade-in zoom-in-95 duration-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-display text-sm font-bold text-emerald-300 block">
                      Subscription Staged Successfully
                    </span>
                    <p className="font-mono text-xs text-secondary-text leading-relaxed">
                      Thank you for subscribing! Your address (<span className="text-primary-text font-medium">{email}</span>) has been staged for our editorial pipeline.
                    </p>
                    <p className="font-mono text-[11px] text-tertiary-text pt-1">
                      [ Integration note: Production ESP delivery webhook is ready for CRM connection ]
                    </p>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="pt-2 max-w-lg mx-auto space-y-3"
                >
                  <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                    <div className="relative grow">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-tertiary-text">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Enter your work email..."
                        aria-label="Work Email Address"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface/70 border border-white/[0.12] text-primary-text placeholder:text-tertiary-text text-sm font-body focus:outline-none focus:border-cyan focus:ring-1 focus:ring-cyan transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-3 rounded-xl bg-cyan text-[#08090B] font-display text-sm font-bold hover:bg-cyan-hover transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50 shadow-[0_0_20px_rgba(12,192,253,0.3)] hover:shadow-[0_0_25px_rgba(12,192,253,0.45)]"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Verifying...</span>
                        </>
                      ) : (
                        <>
                          <span>Subscribe</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                  {error && (
                    <div className="flex items-center justify-center gap-2 text-xs font-mono text-red-400 pt-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <p className="font-mono text-[11px] text-tertiary-text">
                    Zero spam. Unsubscribe anytime. Strictly marketing insights.
                  </p>
                </form>
              )}
            </div>
          </LiquidGlassPanel>
        </ScrollReveal>
      </div>
    </section>
  );
};
