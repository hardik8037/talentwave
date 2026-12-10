import * as React from "react";
import { ArrowRight, ArrowUpRight, Sparkles, Video } from "lucide-react";
import type { CmsPageBlockByType } from "@/lib/cms";
import { resolveCmsMediaUrl } from "@/lib/cms";
import { sanitizeCmsHref } from "@/lib/cms";
import { LexicalRenderer } from "@/components/blog/lexical-renderer";
import { Button } from "@/components/ui/button";
import { LiquidGlassBadge, LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { cn } from "@/lib/utils";
import {
  BlockSectionHeader,
  ResponsiveCmsMedia,
  SafeCmsLink,
  renderHighlightedHeading,
} from "./block-helpers";

/**
 * Editorial hero section block for dynamic CMS pages.
 */
export const HeroSectionBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"heroSection">;
  cmsOrigin: string;
}> = ({ block, cmsOrigin }) => {
  const hasMedia = Boolean(
    resolveCmsMediaUrl(block.media, cmsOrigin, "") ||
      resolveCmsMediaUrl(block.mobileMedia, cmsOrigin, "")
  );
  const sideItems = block.sidePanel?.items ?? [];
  const hasSidePanel =
    Boolean(block.sidePanel?.title) || sideItems.length > 0;

  return (
    <section className="relative w-full bg-[#08090B] pt-28 sm:pt-36 pb-14 sm:pb-20 overflow-hidden">
      <div
        className="absolute top-12 left-1/2 -translate-x-1/2 w-[820px] h-[420px] pointer-events-none opacity-65"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(12,192,253,0.14) 0%, rgba(59,10,107,0.08) 50%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10 space-y-10">
        <div
          className={cn(
            "grid grid-cols-1 gap-10 lg:gap-14 items-start",
            hasSidePanel && "lg:grid-cols-12"
          )}
        >
          <div className={cn("space-y-6 max-w-4xl", hasSidePanel && "lg:col-span-7")}>
            {block.eyebrow ? (
              <LiquidGlassBadge variant="cyan" size="sm">
                <Sparkles className="w-3.5 h-3.5 text-cyan mr-1.5" />
                <span>{block.eyebrow}</span>
              </LiquidGlassBadge>
            ) : null}

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-primary-text leading-[1.04]">
              {renderHighlightedHeading(block.heading, block.highlightedWord)}
            </h1>

            {block.subheading ? (
              <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl leading-relaxed max-w-2xl">
                {block.subheading}
              </p>
            ) : null}

            {block.directAnswer ? (
              <div className="p-4 rounded-xl border border-cyan/25 bg-cyan/[0.04] text-sm sm:text-base text-primary-text/95 max-w-2xl leading-relaxed">
                {block.directAnswer}
              </div>
            ) : null}

            {(block.primaryCtaLabel || block.secondaryCtaLabel) ? (
              <div className="flex flex-wrap items-center gap-4 pt-2">
                {block.primaryCtaLabel ? (
                  <SafeCmsLink href={block.primaryCtaHref} fallbackHref="/contact">
                    <Button
                      variant="primary"
                      size="lg"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      {block.primaryCtaLabel}
                    </Button>
                  </SafeCmsLink>
                ) : null}
                {block.secondaryCtaLabel ? (
                  <SafeCmsLink href={block.secondaryCtaHref} fallbackHref="/services">
                    <Button variant="secondary" size="lg">
                      {block.secondaryCtaLabel}
                    </Button>
                  </SafeCmsLink>
                ) : null}
              </div>
            ) : null}

            {block.highlights && block.highlights.length > 0 ? (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {block.highlights.map((item, idx) => (
                  <span
                    key={`${item.text}-${idx}`}
                    className="px-3.5 py-1.5 rounded-full border border-white/[0.10] bg-white/[0.03] font-mono text-xs text-secondary-text"
                  >
                    {item.text}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {hasSidePanel ? (
            <div className="lg:col-span-5">
              <LiquidGlassPanel variant="standard" className="p-6 sm:p-7 space-y-5">
                {block.sidePanel?.eyebrow ? (
                  <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan font-semibold block">
                    {block.sidePanel.eyebrow}
                  </span>
                ) : null}
                {block.sidePanel?.title ? (
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-primary-text">
                    {block.sidePanel.title}
                  </h2>
                ) : null}
                <div className="space-y-4">
                  {sideItems.map((panelItem, idx) => (
                    <div
                      key={`${panelItem.title}-${idx}`}
                      className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] space-y-2"
                    >
                      <div className="font-display text-sm font-bold text-primary-text">
                        {panelItem.title}
                      </div>
                      {panelItem.tagline ? (
                        <p className="font-body text-xs text-secondary-text leading-relaxed">
                          {panelItem.tagline}
                        </p>
                      ) : null}
                      {panelItem.bullets && panelItem.bullets.length > 0 ? (
                        <ul className="space-y-1 pt-1">
                          {panelItem.bullets.map((bullet, bIdx) => (
                            <li
                              key={`${bullet.label}-${bIdx}`}
                              className="font-mono text-[11px] text-secondary-text flex items-center gap-2"
                            >
                              <span className="w-1 h-1 rounded-full bg-cyan shrink-0" />
                              <span>{bullet.label}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ))}
                </div>
              </LiquidGlassPanel>
            </div>
          ) : null}
        </div>

        {hasMedia ? (
          <ResponsiveCmsMedia
            desktopMedia={block.media}
            mobileMedia={block.mobileMedia}
            cmsOrigin={cmsOrigin}
            fallbackAlt={block.heading}
            className="rounded-2xl border border-white/[0.10]"
            imageClassName="max-h-[480px]"
          />
        ) : null}
      </div>
    </section>
  );
};

/**
 * Editorial Lexical rich-text section block.
 */
export const RichContentBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"richContent">;
  cmsOrigin: string;
}> = ({ block, cmsOrigin }) => (
  <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
    <div
      className={cn(
        "container-fluid space-y-6",
        block.maxWidth !== "wide" && "max-w-4xl"
      )}
    >
      <BlockSectionHeader
        eyebrow={block.eyebrow}
        sectionTag={block.sectionTag}
        heading={block.sectionTitle}
      />

      {block.directAnswer ? (
        <div className="p-4 sm:p-5 rounded-xl border border-cyan/25 bg-cyan/[0.04] text-sm sm:text-base text-primary-text/95 leading-relaxed">
          {block.directAnswer}
        </div>
      ) : null}

      <LexicalRenderer
        content={block.body}
        cmsOrigin={cmsOrigin}
        className="space-y-6 text-secondary-text font-body text-sm sm:text-base leading-relaxed"
      />
    </div>
  </section>
);

/**
 * Two-column split section combining rich editorial copy with responsive desktop/mobile imagery.
 */
export const ImageTextSectionBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"imageTextSection">;
  cmsOrigin: string;
}> = ({ block, cmsOrigin }) => {
  const mediaLeft = block.alignment === "image-left";
  const hasMedia = Boolean(
    resolveCmsMediaUrl(block.desktopMedia, cmsOrigin, "") ||
      resolveCmsMediaUrl(block.mobileMedia, cmsOrigin, "")
  );

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      <div className="container-fluid">
        <ScrollReveal direction="up" duration={650}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div
              className={cn(
                "space-y-5",
                hasMedia ? "lg:col-span-6" : "lg:col-span-10",
                mediaLeft ? "lg:order-2" : "lg:order-1"
              )}
            >
              {(block.eyebrow || block.sectionTag) && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {block.eyebrow ? (
                    <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan font-semibold">
                      {block.eyebrow}
                    </span>
                  ) : null}
                  {block.sectionTag ? (
                    <span className="font-mono text-xs text-tertiary-text">
                      {block.sectionTag}
                    </span>
                  ) : null}
                </div>
              )}

              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-primary-text leading-[1.08]">
                {renderHighlightedHeading(block.heading, block.highlightedPhrase)}
              </h2>

              <LexicalRenderer
                content={block.copy}
                cmsOrigin={cmsOrigin}
                className="space-y-4 text-secondary-text font-body text-sm sm:text-base leading-relaxed"
              />

              {block.ctaLabel ? (
                <div className="pt-2">
                  <SafeCmsLink href={block.ctaHref} fallbackHref="/contact">
                    <Button
                      variant="primary"
                      size="md"
                      rightIcon={<ArrowUpRight className="w-4 h-4" />}
                    >
                      {block.ctaLabel}
                    </Button>
                  </SafeCmsLink>
                </div>
              ) : null}
            </div>

            {hasMedia ? (
              <div
                className={cn(
                  "lg:col-span-6",
                  mediaLeft ? "lg:order-1" : "lg:order-2"
                )}
              >
                <ResponsiveCmsMedia
                  desktopMedia={block.desktopMedia}
                  mobileMedia={block.mobileMedia}
                  cmsOrigin={cmsOrigin}
                  fallbackAlt={block.heading}
                  className="rounded-2xl border border-white/[0.10]"
                />
              </div>
            ) : null}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

/**
 * Responsive multi-column visual gallery grid block.
 */
export const ImageGalleryBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"imageGallery">;
  cmsOrigin: string;
}> = ({ block, cmsOrigin }) => {
  const colClass =
    block.columns === "4"
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : block.columns === "2"
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  const items = block.items ?? [];
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      <div className="container-fluid space-y-8">
        <BlockSectionHeader
          eyebrow={block.eyebrow}
          sectionTag={block.sectionTag}
          heading={block.heading}
          description={block.description}
        />

        <div className={cn("grid gap-6", colClass)}>
          {items.map((item, idx) => {
            const hasMedia = Boolean(
              resolveCmsMediaUrl(item.desktopMedia, cmsOrigin, "") ||
                resolveCmsMediaUrl(item.mobileMedia, cmsOrigin, "")
            );
            if (!hasMedia) {
              return null;
            }
            const safeLink = sanitizeCmsHref(item.href);

            const cardContent = (
              <LiquidGlassPanel
                variant={safeLink ? "interactive" : "standard"}
                className="p-3.5 space-y-3 h-full flex flex-col"
              >
                <ResponsiveCmsMedia
                  desktopMedia={item.desktopMedia}
                  mobileMedia={item.mobileMedia}
                  cmsOrigin={cmsOrigin}
                  fallbackAlt={item.title || item.caption || "Portfolio visual"}
                  className="aspect-[16/10] w-full rounded-xl border border-white/[0.08]"
                  imageClassName="h-full"
                />
                {(item.title || item.caption) ? (
                  <div className="px-1 space-y-1 flex-1">
                    {item.title ? (
                      <h3 className="font-display text-base font-bold text-primary-text">
                        {item.title}
                      </h3>
                    ) : null}
                    {item.caption ? (
                      <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed">
                        {item.caption}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </LiquidGlassPanel>
            );

            return safeLink ? (
              <SafeCmsLink
                key={`${item.title || "img"}-${idx}`}
                href={safeLink}
                className="block h-full"
              >
                {cardContent}
              </SafeCmsLink>
            ) : (
              <div key={`${item.title || "img"}-${idx}`}>{cardContent}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/**
 * Single full-width editorial media showcase block.
 */
export const MediaShowcaseBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"mediaShowcase">;
  cmsOrigin: string;
}> = ({ block, cmsOrigin }) => {
  const url = resolveCmsMediaUrl(block.media, cmsOrigin, "");
  if (!url) {
    return null;
  }

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      <div className="container-fluid max-w-5xl space-y-5">
        {block.title ? (
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-primary-text">
            {block.title}
          </h2>
        ) : null}
        <ResponsiveCmsMedia
          desktopMedia={block.media}
          cmsOrigin={cmsOrigin}
          fallbackAlt={block.title || "Editorial showcase"}
          className="rounded-2xl border border-white/[0.10]"
        />
        {block.caption ? (
          <p className="font-mono text-xs text-secondary-text">{block.caption}</p>
        ) : null}
      </div>
    </section>
  );
};

/**
 * Video showcase section supporting safe external sources or CMS video uploads + responsive posters.
 */
export const VideoSectionBlockRenderer: React.FC<{
  block: CmsPageBlockByType<"videoSection">;
  cmsOrigin: string;
}> = ({ block, cmsOrigin }) => {
  const posterDesktopUrl = resolveCmsMediaUrl(block.posterDesktop, cmsOrigin, "");
  const posterMobileUrl = resolveCmsMediaUrl(block.posterMobile, cmsOrigin, "");
  const posterUrl = posterDesktopUrl || posterMobileUrl;
  const videoFileUrl = resolveCmsMediaUrl(block.videoMedia, cmsOrigin, "");
  const safeExternalVideo = sanitizeCmsHref(block.externalVideoUrl);

  return (
    <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
      <div className="container-fluid max-w-5xl space-y-6">
        <BlockSectionHeader
          eyebrow={block.eyebrow}
          sectionTag={block.sectionTag}
          heading={block.heading}
          description={block.description}
          action={
            block.durationLabel ? (
              <span className="inline-flex items-center gap-2 font-mono text-xs text-cyan border border-cyan/30 px-3 py-1.5 rounded-full bg-cyan/[0.06]">
                <Video className="w-3.5 h-3.5" />
                <span>{block.durationLabel}</span>
              </span>
            ) : null
          }
        />

        {block.sourceType === "media" && videoFileUrl ? (
          <div className="overflow-hidden rounded-2xl border border-white/[0.10] bg-surface">
            <video
              controls
              preload="metadata"
              poster={posterUrl || undefined}
              className="w-full h-auto max-h-[520px] bg-black"
            >
              <source src={videoFileUrl} />
              Your browser does not support HTML5 video playback.
            </video>
          </div>
        ) : posterUrl ? (
          <ResponsiveCmsMedia
            desktopMedia={block.posterDesktop}
            mobileMedia={block.posterMobile}
            cmsOrigin={cmsOrigin}
            fallbackAlt={block.heading}
            className="rounded-2xl border border-white/[0.10]"
            imageClassName="max-h-[480px]"
          />
        ) : null}

        {safeExternalVideo ? (
          <div>
            <SafeCmsLink
              href={safeExternalVideo}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan hover:underline"
            >
              <span>Watch Video Source</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </SafeCmsLink>
          </div>
        ) : null}

        {block.transcriptSummary ? (
          <div className="p-5 rounded-xl border border-white/[0.08] bg-surface/60 text-xs sm:text-sm text-secondary-text leading-relaxed">
            <span className="font-mono text-[10px] uppercase tracking-widest text-tertiary-text block mb-2">
              Video Transcript Summary
            </span>
            <p>{block.transcriptSummary}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
};
