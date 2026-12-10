import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { sanitizeCmsHref, resolveCmsMediaUrl, type CmsMedia } from "@/lib/cms";
import { cn } from "@/lib/utils";

/**
 * Resolves a block heading with an optional highlighted editorial italic cyan phrase.
 */
export function renderHighlightedHeading(
  heading: string,
  highlightedPhrase?: string | null
): React.ReactNode {
  const phrase = highlightedPhrase?.trim();
  if (!phrase) {
    return heading;
  }

  const lowerHeading = heading.toLowerCase();
  const lowerPhrase = phrase.toLowerCase();
  const idx = lowerHeading.indexOf(lowerPhrase);
  if (idx === -1) {
    return heading;
  }

  const before = heading.slice(0, idx);
  const match = heading.slice(idx, idx + phrase.length);
  const after = heading.slice(idx + phrase.length);

  return (
    <>
      {before}
      <span className="font-editorial italic font-normal text-cyan">{match}</span>
      {after}
    </>
  );
}

/**
 * Shared editorial section header strip used across CMS modular blocks.
 */
export const BlockSectionHeader: React.FC<{
  eyebrow?: string | null;
  sectionTag?: string | null;
  heading?: string | null;
  highlightedPhrase?: string | null;
  description?: string | null;
  action?: React.ReactNode;
  headingId?: string;
}> = ({
  eyebrow,
  sectionTag,
  heading,
  highlightedPhrase,
  description,
  action,
  headingId,
}) => {
  if (!eyebrow && !sectionTag && !heading && !description && !action) {
    return null;
  }

  return (
    <div className="space-y-6">
      {(eyebrow || sectionTag) && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
          {eyebrow ? (
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan" />
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan font-semibold">
                {eyebrow}
              </span>
            </div>
          ) : (
            <span />
          )}
          {sectionTag ? (
            <span className="font-mono text-xs text-tertiary-text tracking-widest uppercase">
              {sectionTag}
            </span>
          ) : null}
        </div>
      )}

      {(heading || description || action) && (
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4 max-w-3xl">
            {heading ? (
              <h2
                id={headingId}
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-primary-text leading-[1.08]"
              >
                {renderHighlightedHeading(heading, highlightedPhrase)}
              </h2>
            ) : null}
            {description ? (
              <p className="font-body text-secondary-text text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl">
                {description}
              </p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      )}
    </div>
  );
};

/**
 * Renders either an internal Next.js Link or an external anchor, dropping unsafe schemes.
 */
export const SafeCmsLink: React.FC<{
  href?: string | null;
  fallbackHref?: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}> = ({ href, fallbackHref, className, ariaLabel, children }) => {
  const safe =
    sanitizeCmsHref(href) ?? (fallbackHref ? sanitizeCmsHref(fallbackHref) : null);
  if (!safe) {
    return <span className={className}>{children}</span>;
  }

  const isExternal =
    safe.startsWith("http://") ||
    safe.startsWith("https://") ||
    safe.startsWith("mailto:") ||
    safe.startsWith("tel:");

  if (isExternal) {
    return (
      <a
        href={safe}
        target={safe.startsWith("http") ? "_blank" : undefined}
        rel={safe.startsWith("http") ? "noopener noreferrer" : undefined}
        aria-label={ariaLabel}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={safe} aria-label={ariaLabel} className={className}>
      {children}
    </Link>
  );
};

function getMediaAltText(media: string | CmsMedia | null | undefined, fallbackAlt: string): string {
  if (media && typeof media === "object") {
    if (media.isDecorative) {
      return "";
    }
    if (typeof media.altText === "string" && media.altText.trim().length > 0) {
      return media.altText.trim();
    }
  }
  return fallbackAlt;
}

/**
 * Renders desktop and optional mobile-specific CMS media cleanly using next/image.
 */
export const ResponsiveCmsMedia: React.FC<{
  desktopMedia?: string | CmsMedia | null;
  mobileMedia?: string | CmsMedia | null;
  cmsOrigin: string;
  fallbackAlt: string;
  className?: string;
  imageClassName?: string;
}> = ({
  desktopMedia,
  mobileMedia,
  cmsOrigin,
  fallbackAlt,
  className,
  imageClassName,
}) => {
  const desktopUrl = resolveCmsMediaUrl(desktopMedia, cmsOrigin, "");
  const mobileUrl = resolveCmsMediaUrl(mobileMedia, cmsOrigin, "");
  if (!desktopUrl && !mobileUrl) {
    return null;
  }

  const primaryUrl = desktopUrl || mobileUrl;
  const alt = getMediaAltText(desktopMedia ?? mobileMedia, fallbackAlt);

  if (desktopUrl && mobileUrl && desktopUrl !== mobileUrl) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image
          src={desktopUrl}
          alt={alt}
          width={1400}
          height={900}
          className={cn("hidden md:block w-full h-auto object-cover", imageClassName)}
        />
        <Image
          src={mobileUrl}
          alt={getMediaAltText(mobileMedia, fallbackAlt)}
          width={800}
          height={900}
          className={cn("block md:hidden w-full h-auto object-cover", imageClassName)}
        />
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={primaryUrl}
        alt={alt}
        width={1400}
        height={900}
        className={cn("w-full h-auto object-cover", imageClassName)}
      />
    </div>
  );
};
