"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export const ContactClosing: React.FC = () => {
  return (
    <section
      aria-labelledby="contact-closing-heading"
      className="relative z-20 w-full bg-[#08090B] py-16 sm:py-20 border-t border-border-subtle/30 overflow-hidden"
    >
      {/* Background Ambience: Subtle Glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-48 bg-[radial-gradient(ellipse_at_bottom,rgba(12,192,253,0.08)_0%,rgba(59,10,107,0.04)_50%,transparent_75%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="container-custom relative z-10 text-center">
        <ScrollReveal direction="up" duration={700}>
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan/20 bg-cyan/[0.06] text-cyan text-xs font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>COLLECTIVE MOMENTUM</span>
            </div>

            <h2
              id="contact-closing-heading"
              className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-primary-text leading-tight"
            >
              YOUR NEXT CHAPTER STARTS WITH{" "}
              <span className="font-editorial italic font-normal text-cyan">
                a conversation
              </span>
              .
            </h2>

            <p className="font-body text-secondary-text text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
              Let&apos;s bring the right people, ideas and technology together.
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

