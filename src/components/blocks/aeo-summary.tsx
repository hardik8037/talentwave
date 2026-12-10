import * as React from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { CmsAeoData } from "@/lib/cms";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { SafeCmsLink } from "./block-helpers";

/**
 * Visible direct-answer summary, key takeaways, verification metadata, and references for AEO/GEO.
 */
export const PageAeoSummary: React.FC<{
  aeo?: CmsAeoData | null;
  maxWidthClass?: string;
}> = ({ aeo, maxWidthClass = "max-w-4xl" }) => {
  if (!aeo) {
    return null;
  }

  const hasAnswer = Boolean(aeo.directAnswer?.trim());
  const hasTakeaways = aeo.keyTakeaways.length > 0;
  const hasRefs = aeo.references.length > 0;
  const hasReviewer = Boolean(aeo.reviewedBy?.trim() || aeo.lastVerifiedAt?.trim());

  if (!hasAnswer && !hasTakeaways && !hasRefs && !hasReviewer) {
    return null;
  }

  return (
    <section
      aria-label="Direct Summary & References"
      className="w-full bg-[#08090B] py-8 sm:py-10 border-t border-border-subtle/40"
    >
      <div className={`container-fluid ${maxWidthClass}`}>
        <ScrollReveal direction="up" duration={600}>
          <LiquidGlassPanel
            variant="standard"
            className="p-6 sm:p-8 space-y-5 border border-cyan/25"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan font-semibold">
                {aeo.contentType
                  ? `${aeo.contentType.toUpperCase()} // DIRECT SUMMARY`
                  : "DIRECT SUMMARY"}
              </span>
              {hasReviewer ? (
                <span className="font-mono text-[11px] text-tertiary-text">
                  {[
                    aeo.reviewedBy ? `Reviewed by ${aeo.reviewedBy}` : null,
                    aeo.lastVerifiedAt
                      ? `Verified ${aeo.lastVerifiedAt.slice(0, 10)}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              ) : null}
            </div>

            {hasAnswer ? (
              <p className="font-body text-sm sm:text-base text-primary-text/95 leading-relaxed">
                {aeo.directAnswer}
              </p>
            ) : null}

            {hasTakeaways ? (
              <div className="space-y-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-secondary-text block">
                  Key Takeaways
                </span>
                <ul className="space-y-1.5">
                  {aeo.keyTakeaways.map((point, idx) => (
                    <li
                      key={`${point}-${idx}`}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-secondary-text"
                    >
                      <CheckCircle2 className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {hasRefs ? (
              <div className="pt-3 border-t border-white/[0.08] space-y-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-tertiary-text block">
                  Sources &amp; References
                </span>
                <ul className="flex flex-wrap gap-2">
                  {aeo.references.map((ref, idx) => (
                    <li key={`${ref.url}-${idx}`}>
                      <SafeCmsLink
                        href={ref.url}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-cyan hover:border-cyan/45 transition-colors"
                      >
                        <span>{ref.label}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </SafeCmsLink>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </LiquidGlassPanel>
        </ScrollReveal>
      </div>
    </section>
  );
};
