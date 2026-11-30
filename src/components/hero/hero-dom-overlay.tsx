import * as React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HeroDomOverlayProps {
  className?: string;
}

export const HeroDomOverlay: React.FC<HeroDomOverlayProps> = ({ className = "" }) => {
  return (
    <div className={`flex flex-col justify-center space-y-6 lg:space-y-8 z-10 ${className}`}>
      {/* Editorial Eyebrow Label */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="cyan" size="sm">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-cyan" />
            <span>CREATIVE TECHNOLOGY & STRATEGY</span>
          </span>
        </Badge>
        <span className="font-mono text-xs text-secondary-text hidden sm:inline">
          [ TALENTWAVE DIGITAL ]
        </span>
      </div>

      {/* Main Editorial Headline */}
      <div className="space-y-2">
        <h1 className="font-display text-4xl sm:text-6xl xl:text-7xl font-bold tracking-tight text-primary-text leading-[1.06]">
          Different Thinking.{" "}
          <span className="font-editorial italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-cyan via-[#B347FF] to-[#FF007A] block sm:inline">
            Extraordinary Growth.
          </span>
        </h1>
      </div>

      {/* Concise, Compelling Agency Description */}
      <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl max-w-xl leading-relaxed">
        We architect category-defining digital brands, high-performance web systems, and revenue-multiplying marketing ecosystems for ambitious technology enterprises.
      </p>

      {/* Dual Conversion Action CTAs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
        <Link href="/contact">
          <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
            Start a Project
          </Button>
        </Link>
        <Link href="/contact#inquiry-form">
          <Button variant="secondary" size="lg">
            Book a Consultation
          </Button>
        </Link>
      </div>

      {/* Studio Telemetry Badges */}
      <div className="pt-4 border-t border-border-subtle/70 flex flex-wrap items-center gap-3 font-mono text-[11px] text-tertiary-text">
        <span className="text-secondary-text">DIRECTION:</span>
        <span className="text-cyan font-semibold">CHROMATIC DIGITAL ARCHITECTURE</span>
        <span>·</span>
        <span className="text-[#FF007A]">PBR IRIDESCENT CHROME</span>
        <span>·</span>
        <span className="text-[#0051FF]">COBALT GLASS</span>
        <span>·</span>
        <span className="text-[#FF7A00]">SOLAR AMBER</span>
      </div>
    </div>
  );
};
