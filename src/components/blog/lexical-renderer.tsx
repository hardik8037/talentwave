import * as React from "react";
import Link from "next/link";
import { Check, ExternalLink, Quote, Sparkles, SquareCheck, Square } from "lucide-react";
import { resolveCmsMediaUrl } from "../../lib/cms/mappers";
import type { CmsLexicalNode, CmsLexicalState, CmsMedia } from "../../lib/cms/schemas";
import { LiquidGlassPanel } from "../ui/liquid-glass";

const FORMAT_BOLD = 1;
const FORMAT_ITALIC = 2;
const FORMAT_STRIKETHROUGH = 4;
const FORMAT_UNDERLINE = 8;
const FORMAT_CODE = 16;
const FORMAT_SUBSCRIPT = 32;
const FORMAT_SUPERSCRIPT = 64;

const ALLOWED_EMBED_HOSTS = new Set([
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "youtube-nocookie.com",
  "player.vimeo.com",
  "www.loom.com",
]);

/**
 * Validates Lexical inline link URLs, rejecting javascript:, data:, vbscript:, and malformed values.
 */
export function sanitizeLexicalHref(rawHref: unknown): string | null {
  if (typeof rawHref !== "string") {
    return null;
  }
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed.startsWith("//")) {
    return null;
  }
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validates Safe Media Embed URLs against the CMS HTTPS provider allowlist.
 */
export function sanitizeSafeEmbedUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== "string") {
    return null;
  }
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") {
      return null;
    }
    if (!ALLOWED_EMBED_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function getAlignmentClass(format: unknown): string {
  switch (format) {
    case "center":
      return "text-center";
    case "right":
      return "text-right";
    case "justify":
      return "text-justify";
    default:
      return "";
  }
}

function renderFormattedText(node: CmsLexicalNode, key: React.Key): React.ReactNode {
  const text = typeof node.text === "string" ? node.text : "";
  if (!text) {
    return null;
  }

  const bitmask = typeof node.format === "number" ? node.format : 0;
  let content: React.ReactNode = text;

  if (bitmask & FORMAT_CODE) {
    content = (
      <code className="px-1.5 py-0.5 rounded bg-surface border border-white/10 font-mono text-[0.9em] text-cyan">
        {content}
      </code>
    );
  }
  if (bitmask & FORMAT_BOLD) {
    content = <strong className="font-semibold text-primary-text">{content}</strong>;
  }
  if (bitmask & FORMAT_ITALIC) {
    content = <em className="italic">{content}</em>;
  }
  if (bitmask & FORMAT_UNDERLINE) {
    content = <span className="underline underline-offset-4">{content}</span>;
  }
  if (bitmask & FORMAT_STRIKETHROUGH) {
    content = <s className="line-through opacity-75">{content}</s>;
  }
  if (bitmask & FORMAT_SUBSCRIPT) {
    content = <sub>{content}</sub>;
  }
  if (bitmask & FORMAT_SUPERSCRIPT) {
    content = <sup>{content}</sup>;
  }

  return <React.Fragment key={key}>{content}</React.Fragment>;
}

interface RenderContext {
  cmsOrigin: string;
}

function renderInlineChildren(
  children: CmsLexicalNode[] | undefined,
  ctx: RenderContext
): React.ReactNode[] {
  if (!Array.isArray(children) || children.length === 0) {
    return [];
  }

  return children.map((child, idx) => renderInlineNode(child, idx, ctx));
}

function renderInlineNode(
  node: CmsLexicalNode,
  key: React.Key,
  ctx: RenderContext
): React.ReactNode {
  switch (node.type) {
    case "text":
      return renderFormattedText(node, key);
    case "linebreak":
      return <br key={key} />;
    case "tab":
      return <React.Fragment key={key}>{"  "}</React.Fragment>;
    case "link":
    case "autolink": {
      const rawUrl =
        typeof node.fields?.url === "string" ? node.fields.url : node.url;
      const safeHref = sanitizeLexicalHref(rawUrl);
      const inlineBody = renderInlineChildren(node.children, ctx);
      if (!safeHref) {
        return <React.Fragment key={key}>{inlineBody}</React.Fragment>;
      }
      const isInternal = safeHref.startsWith("/") || safeHref.startsWith("#");
      const openNewTab =
        (node.fields?.newTab === true || node.newTab === true) && !isInternal;

      if (isInternal) {
        return (
          <Link
            key={key}
            href={safeHref}
            className="text-cyan hover:text-cyan-hover underline decoration-cyan/50 underline-offset-4 transition-colors"
          >
            {inlineBody}
          </Link>
        );
      }

      return (
        <a
          key={key}
          href={safeHref}
          target={openNewTab ? "_blank" : undefined}
          rel={openNewTab ? "noopener noreferrer" : undefined}
          className="text-cyan hover:text-cyan-hover underline decoration-cyan/50 underline-offset-4 transition-colors"
        >
          {inlineBody}
        </a>
      );
    }
    default:
      if (Array.isArray(node.children)) {
        return (
          <React.Fragment key={key}>
            {renderInlineChildren(node.children, ctx)}
          </React.Fragment>
        );
      }
      return null;
  }
}

function renderCalloutBlock(
  fields: Record<string, unknown>,
  key: React.Key
): React.ReactNode {
  const tone =
    fields.tone === "warning" || fields.tone === "highlight" || fields.tone === "info"
      ? fields.tone
      : "info";
  const heading =
    typeof fields.heading === "string" && fields.heading.trim()
      ? fields.heading.trim()
      : tone === "highlight"
        ? "Strategic Takeaway"
        : tone === "warning"
          ? "Important Consideration"
          : "Editorial Note";
  const body = typeof fields.body === "string" ? fields.body : "";
  if (!body) {
    return null;
  }

  const borderTone =
    tone === "warning"
      ? "border-l-amber-400"
      : "border-l-cyan";
  const labelColor =
    tone === "warning" ? "text-amber-300" : "text-cyan";

  return (
    <LiquidGlassPanel
      key={key}
      variant={tone === "highlight" ? "cyan" : "default"}
      glow={tone === "highlight"}
      intensity="low"
      className={`p-5 sm:p-6 my-6 border-l-2 ${borderTone}`}
    >
      <div className="flex items-start gap-3">
        <Sparkles className={`w-4 h-4 ${labelColor} shrink-0 mt-0.5`} />
        <div>
          <span
            className={`font-mono text-[11px] ${labelColor} font-bold tracking-wider uppercase block mb-1`}
          >
            {heading}
          </span>
          <p className="font-body text-sm sm:text-base text-primary-text leading-relaxed">
            {body}
          </p>
        </div>
      </div>
    </LiquidGlassPanel>
  );
}

function renderKeyTakeawaysBlock(
  fields: Record<string, unknown>,
  key: React.Key
): React.ReactNode {
  const heading =
    typeof fields.heading === "string" && fields.heading.trim()
      ? fields.heading.trim()
      : "Key Takeaways";
  const rawItems = Array.isArray(fields.items) ? fields.items : [];
  const points = rawItems
    .map((item) =>
      item && typeof item === "object" && "point" in item && typeof item.point === "string"
        ? item.point.trim()
        : ""
    )
    .filter(Boolean);

  if (points.length === 0) {
    return null;
  }

  return (
    <div
      key={key}
      className="p-5 sm:p-6 rounded-xl bg-surface/40 border border-white/[0.06] my-6 space-y-3"
    >
      <span className="font-mono text-xs text-cyan uppercase tracking-wider block font-semibold">
        {heading}
      </span>
      <ul className="space-y-2.5">
        {points.map((point, idx) => (
          <li
            key={`${point}-${idx}`}
            className="flex items-start gap-3 text-xs sm:text-sm font-mono text-primary-text"
          >
            <span className="w-4 h-4 rounded-full bg-cyan/15 border border-cyan/30 flex items-center justify-center text-cyan shrink-0 mt-0.5">
              <Check className="w-2.5 h-2.5" />
            </span>
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function renderSafeEmbedBlock(
  fields: Record<string, unknown>,
  key: React.Key
): React.ReactNode {
  const safeUrl = sanitizeSafeEmbedUrl(fields.embedUrl);
  const title =
    typeof fields.title === "string" && fields.title.trim()
      ? fields.title.trim()
      : "Embedded media";
  const caption =
    typeof fields.caption === "string" && fields.caption.trim()
      ? fields.caption.trim()
      : null;

  if (!safeUrl) {
    return null;
  }

  return (
    <figure key={key} className="my-8 space-y-2.5">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-surface">
        <iframe
          src={safeUrl}
          title={title}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
      {caption ? (
        <figcaption className="flex items-center justify-between gap-2 font-mono text-xs text-tertiary-text">
          <span>{caption}</span>
          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
        </figcaption>
      ) : null}
    </figure>
  );
}

function renderUploadNode(
  node: CmsLexicalNode,
  key: React.Key,
  ctx: RenderContext
): React.ReactNode {
  const value = node.value;
  if (!value || typeof value !== "object") {
    return null;
  }
  const media = value as CmsMedia;
  const src = resolveCmsMediaUrl(media, ctx.cmsOrigin);
  if (!src || !sanitizeLexicalHref(src)) {
    return null;
  }

  const alt =
    (typeof media.altText === "string" && media.altText.trim()) ||
    "Editorial visual";
  const fieldCaption =
    typeof node.fields?.caption === "string" && node.fields.caption.trim()
      ? node.fields.caption.trim()
      : null;
  const caption =
    fieldCaption ??
    (typeof media.caption === "string" && media.caption.trim()
      ? media.caption.trim()
      : null);

  return (
    <figure
      key={key}
      className="my-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-surface/30"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={typeof media.width === "number" ? media.width : undefined}
        height={typeof media.height === "number" ? media.height : undefined}
        loading="lazy"
        className="w-full h-auto object-cover"
      />
      {caption ? (
        <figcaption className="px-4 py-3 font-mono text-xs text-secondary-text border-t border-white/[0.06]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function renderBlockLevelNode(
  node: CmsLexicalNode,
  key: React.Key,
  ctx: RenderContext
): React.ReactNode {
  const alignClass = getAlignmentClass(node.format);

  switch (node.type) {
    case "paragraph": {
      const inner = renderInlineChildren(node.children, ctx);
      if (inner.length === 0) {
        return null;
      }
      return (
        <p
          key={key}
          className={`font-body text-secondary-text text-base sm:text-lg leading-relaxed ${alignClass}`.trim()}
        >
          {inner}
        </p>
      );
    }

    case "heading": {
      const tag = node.tag || "h2";
      const inner = renderInlineChildren(node.children, ctx);
      if (tag === "h3") {
        return (
          <h3
            key={key}
            className={`font-display text-xl sm:text-2xl font-bold text-primary-text tracking-tight pt-2 ${alignClass}`.trim()}
          >
            {inner}
          </h3>
        );
      }
      if (tag === "h4") {
        return (
          <h4
            key={key}
            className={`font-display text-lg sm:text-xl font-semibold text-primary-text pt-1 ${alignClass}`.trim()}
          >
            {inner}
          </h4>
        );
      }
      return (
        <h2
          key={key}
          className={`font-display text-2xl sm:text-3xl font-bold text-primary-text tracking-tight ${alignClass}`.trim()}
        >
          {inner}
        </h2>
      );
    }

    case "list": {
      const items = Array.isArray(node.children) ? node.children : [];
      if (items.length === 0) {
        return null;
      }

      const isChecklist = node.listType === "check";
      const isOrdered = node.tag === "ol" || node.listType === "number";

      if (isOrdered) {
        return (
          <div
            key={key}
            className="p-5 rounded-xl bg-surface/40 border border-white/[0.06] my-6"
          >
            <ol
              start={typeof node.start === "number" ? node.start : 1}
              className="space-y-2.5"
            >
              {items.map((item, idx) => {
                const displayNumber = String(
                  (typeof node.start === "number" ? node.start : 1) + idx
                ).padStart(2, "0");
                return (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-xs sm:text-sm font-mono text-primary-text"
                  >
                    <span className="text-cyan font-bold shrink-0 mt-0.5">
                      {displayNumber}.
                    </span>
                    <span>{renderInlineChildren(item.children, ctx)}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        );
      }

      return (
        <div
          key={key}
          className="p-5 rounded-xl bg-surface/40 border border-white/[0.06] my-6"
        >
          <ul className="space-y-2.5">
            {items.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-xs sm:text-sm font-mono text-primary-text"
              >
                {isChecklist ? (
                  item.checked ? (
                    <SquareCheck
                      aria-label="Checked item"
                      className="w-4 h-4 text-cyan shrink-0 mt-0.5"
                    />
                  ) : (
                    <Square
                      aria-label="Unchecked item"
                      className="w-4 h-4 text-tertiary-text shrink-0 mt-0.5"
                    />
                  )
                ) : (
                  <span className="w-4 h-4 rounded-full bg-cyan/15 border border-cyan/30 flex items-center justify-center text-cyan shrink-0 mt-0.5">
                    <Check className="w-2.5 h-2.5" />
                  </span>
                )}
                <span>{renderInlineChildren(item.children, ctx)}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    case "quote":
      return (
        <blockquote
          key={key}
          className="my-8 pl-6 border-l-2 border-cyan/40 italic font-editorial text-xl sm:text-2xl text-cyan/90 leading-snug"
        >
          <div className="flex items-start gap-3">
            <Quote className="w-5 h-5 text-cyan shrink-0 not-italic opacity-60" />
            <p>{renderInlineChildren(node.children, ctx)}</p>
          </div>
        </blockquote>
      );

    case "horizontalrule":
      return <hr key={key} className="my-8 border-t border-white/[0.08]" />;

    case "upload":
      return renderUploadNode(node, key, ctx);

    case "block": {
      const fields = node.fields ?? {};
      switch (fields.blockType) {
        case "callout":
          return renderCalloutBlock(fields, key);
        case "keyTakeaways":
          return renderKeyTakeawaysBlock(fields, key);
        case "safeEmbed":
          return renderSafeEmbedBlock(fields, key);
        case "sectionAnchor": {
          const anchorId =
            typeof fields.anchorId === "string" ? fields.anchorId : "";
          return anchorId ? (
            <div key={key} id={anchorId} className="scroll-mt-28" />
          ) : null;
        }
        default:
          return null;
      }
    }

    default:
      if (Array.isArray(node.children)) {
        return (
          <div key={key} className="space-y-4">
            {node.children.map((child, idx) =>
              renderBlockLevelNode(child, `${String(key)}-${idx}`, ctx)
            )}
          </div>
        );
      }
      return null;
  }
}

interface AnchoredGroup {
  anchorId: string | null;
  nodes: CmsLexicalNode[];
}

function groupBySectionAnchors(nodes: CmsLexicalNode[]): AnchoredGroup[] {
  const groups: AnchoredGroup[] = [{ anchorId: null, nodes: [] }];

  for (const node of nodes) {
    if (
      node.type === "block" &&
      node.fields?.blockType === "sectionAnchor" &&
      typeof node.fields.anchorId === "string" &&
      node.fields.anchorId.trim().length > 0
    ) {
      groups.push({
        anchorId: node.fields.anchorId.trim(),
        nodes: [],
      });
      continue;
    }

    groups[groups.length - 1].nodes.push(node);
  }

  return groups;
}

export interface LexicalRendererProps {
  content: CmsLexicalState | null | undefined;
  cmsOrigin?: string;
  showExecutiveSummaryCard?: boolean;
  className?: string;
}

/**
 * Pure React Lexical AST renderer preserving Talentwave Digital typography and sticky TOC scroll-spy.
 */
export function LexicalRenderer({
  content,
  cmsOrigin = "http://localhost:3001",
  showExecutiveSummaryCard = false,
  className,
}: LexicalRendererProps) {
  const nodes = content?.root?.children;
  if (!Array.isArray(nodes) || nodes.length === 0) {
    return null;
  }

  const ctx: RenderContext = { cmsOrigin };
  const groups = groupBySectionAnchors(nodes);
  const leadGroup = groups[0];
  const anchoredSections = groups.slice(1);

  return (
    <div className={className ?? "space-y-10"}>
      {leadGroup.nodes.length > 0 ? (
        showExecutiveSummaryCard ? (
          <div className="p-6 sm:p-8 rounded-2xl bg-surface/30 border border-cyan/20 relative overflow-hidden space-y-4">
            <div
              className="absolute top-0 right-0 w-32 h-32 bg-cyan/5 rounded-full blur-2xl pointer-events-none"
              aria-hidden="true"
            />
            <span className="font-mono text-xs text-cyan uppercase tracking-wider block font-semibold">
              EXECUTIVE SUMMARY
            </span>
            <div className="space-y-4">
              {leadGroup.nodes.map((node, idx) =>
                renderBlockLevelNode(node, `lead-${idx}`, ctx)
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {leadGroup.nodes.map((node, idx) =>
              renderBlockLevelNode(node, `lead-${idx}`, ctx)
            )}
          </div>
        )
      ) : null}

      {anchoredSections.map((group, sectionIdx) => {
        const sectionNumber = String(sectionIdx + 1).padStart(2, "0");
        return (
          <section
            key={group.anchorId ?? `section-${sectionIdx}`}
            id={group.anchorId ?? undefined}
            className="space-y-5 pt-4 scroll-mt-28"
          >
            <div className="font-mono text-xs text-cyan tracking-wider">
              SECTION {sectionNumber}
            </div>
            <div className="space-y-5">
              {group.nodes.map((node, nodeIdx) =>
                renderBlockLevelNode(node, `s${sectionIdx}-${nodeIdx}`, ctx)
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
