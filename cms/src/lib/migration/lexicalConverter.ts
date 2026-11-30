import crypto from "node:crypto";
import { formatSlug } from "@/fields/slug";

export interface LexicalTextNode {
  type: "text";
  version: 1;
  detail: number;
  format: number;
  mode: "normal";
  style: string;
  text: string;
}

export interface LexicalParagraphNode {
  type: "paragraph";
  version: 1;
  direction: "ltr" | null;
  format: "" | "left" | "start" | "center" | "right" | "end" | "justify";
  indent: number;
  textFormat: number;
  children: LexicalTextNode[];
  [k: string]: unknown;
}

export interface LexicalHeadingNode {
  type: "heading";
  version: 1;
  tag: "h2" | "h3" | "h4";
  direction: "ltr" | null;
  format: "" | "left" | "start" | "center" | "right" | "end" | "justify";
  indent: number;
  children: LexicalTextNode[];
  [k: string]: unknown;
}

export interface LexicalQuoteNode {
  type: "quote";
  version: 1;
  direction: "ltr" | null;
  format: "" | "left" | "start" | "center" | "right" | "end" | "justify";
  indent: number;
  children: LexicalTextNode[];
  [k: string]: unknown;
}

export interface LexicalListItemNode {
  type: "listitem";
  version: 1;
  value: number;
  checked?: boolean;
  direction: "ltr" | null;
  format: "" | "left" | "start" | "center" | "right" | "end" | "justify";
  indent: number;
  children: LexicalTextNode[];
  [k: string]: unknown;
}

export interface LexicalListNode {
  type: "list";
  version: 1;
  listType: "bullet" | "number" | "check";
  tag: "ul" | "ol";
  start: number;
  direction: "ltr" | null;
  format: "" | "left" | "start" | "center" | "right" | "end" | "justify";
  indent: number;
  children: LexicalListItemNode[];
  [k: string]: unknown;
}

export interface LexicalBlockNode<
  TFields extends Record<string, unknown> = Record<string, unknown>,
> {
  type: "block";
  version: 2;
  format: "";
  fields: {
    id: string;
    blockName: string;
    blockType: string;
  } & TFields;
  [k: string]: unknown;
}

export type CmsLexicalChildNode =
  | LexicalParagraphNode
  | LexicalHeadingNode
  | LexicalQuoteNode
  | LexicalListNode
  | LexicalBlockNode;

export interface CmsLexicalEditorState {
  root: {
    type: "root";
    version: 1;
    direction: "ltr";
    format: "";
    indent: number;
    children: CmsLexicalChildNode[];
  };
  [k: string]: unknown;
}

export interface LegacyBlogTocEntry {
  id: string;
  label: string;
}

export interface ConvertedBlogTocEntry {
  anchorId: string;
  label: string;
}

export interface LegacyBlogSectionInput {
  sectionId: string;
  heading: string;
  paragraphs: string[];
  keyTakeaway?: string | null;
  quote?: string | null;
  bulletPoints: string[];
  orderIndex: number;
}

export interface LegacyBlogContentInput {
  introduction: string;
  tableOfContents?: unknown;
  sections: LegacyBlogSectionInput[];
}

export interface BlogLexicalConversionResult {
  lexicalState: CmsLexicalEditorState;
  tableOfContents: ConvertedBlogTocEntry[];
  stats: {
    paragraphCount: number;
    headingCount: number;
    anchorCount: number;
    listCount: number;
    quoteCount: number;
    calloutCount: number;
  };
}

export interface LegacyServiceNarrativeInput {
  positioningStatement: string;
  heroSupportingCopy: string;
  heroCapabilities: string[];
  challengesHeading?: string;
  challengesDesc?: string;
  approachHeading?: string;
  approachDesc?: string;
  whyHeading?: string;
  whyDesc?: string;
}

function stableBlockId(seed: string): string {
  return crypto.createHash("sha256").update(seed).digest("hex").slice(0, 24);
}

export function createTextNode(text: string): LexicalTextNode {
  return {
    type: "text",
    version: 1,
    detail: 0,
    format: 0,
    mode: "normal",
    style: "",
    text,
  };
}

export function createParagraphNode(text: string): LexicalParagraphNode {
  return {
    type: "paragraph",
    version: 1,
    direction: "ltr",
    format: "",
    indent: 0,
    textFormat: 0,
    children: [createTextNode(text)],
  };
}

export function createHeadingNode(
  tag: "h2" | "h3" | "h4",
  text: string
): LexicalHeadingNode {
  return {
    type: "heading",
    version: 1,
    tag,
    direction: "ltr",
    format: "",
    indent: 0,
    children: [createTextNode(text)],
  };
}

export function createQuoteNode(text: string): LexicalQuoteNode {
  return {
    type: "quote",
    version: 1,
    direction: "ltr",
    format: "",
    indent: 0,
    children: [createTextNode(text)],
  };
}

export function createBulletListNode(items: string[]): LexicalListNode {
  return {
    type: "list",
    version: 1,
    listType: "bullet",
    tag: "ul",
    start: 1,
    direction: "ltr",
    format: "",
    indent: 0,
    children: items.map((item, idx) => ({
      type: "listitem",
      version: 1,
      value: idx + 1,
      direction: "ltr",
      format: "",
      indent: 0,
      children: [createTextNode(item)],
    })),
  };
}

export function createLexicalBlockNode<TFields extends Record<string, unknown>>(
  blockType: string,
  fields: TFields,
  blockName: string,
  idSeed: string
): LexicalBlockNode<TFields> {
  return {
    type: "block",
    version: 2,
    format: "",
    fields: {
      id: stableBlockId(`${blockType}:${idSeed}`),
      blockName,
      blockType,
      ...fields,
    },
  };
}

function wrapRoot(children: CmsLexicalChildNode[]): CmsLexicalEditorState {
  return {
    root: {
      type: "root",
      version: 1,
      direction: "ltr",
      format: "",
      indent: 0,
      children:
        children.length > 0 ? children : [createParagraphNode(" ")],
    },
  };
}

export function normalizeSectionAnchorId(
  rawSectionId: string | null | undefined,
  fallbackHeading: string
): string {
  const normalized = formatSlug(rawSectionId || fallbackHeading || "section");
  return normalized || "section";
}

function parseLegacyTocEntries(rawToc: unknown): Map<string, string> {
  const tocLabels = new Map<string, string>();
  if (!Array.isArray(rawToc)) {
    return tocLabels;
  }
  for (const item of rawToc) {
    if (
      item &&
      typeof item === "object" &&
      "id" in item &&
      "label" in item &&
      typeof item.id === "string" &&
      typeof item.label === "string"
    ) {
      const anchor = normalizeSectionAnchorId(item.id, item.label);
      if (!tocLabels.has(anchor)) {
        tocLabels.set(anchor, item.label.trim());
      }
    }
  }
  return tocLabels;
}

export function parseReadingTimeMinutes(
  raw: string | number | null | undefined
): number {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.min(120, Math.max(1, Math.round(raw)));
  }
  if (typeof raw === "string") {
    const match = /(\d+)/.exec(raw);
    if (match?.[1]) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        return Math.min(120, parsed);
      }
    }
  }
  return 5;
}

/**
 * Deterministically converts a structured legacy Prisma blog post (introduction, TOC,
 * ordered BlogSection records, bullets, quotes, key takeaways) into a Payload Lexical document.
 */
export function convertLegacyBlogToLexical(
  input: LegacyBlogContentInput
): BlogLexicalConversionResult {
  const children: CmsLexicalChildNode[] = [];
  const tocLabelsByAnchor = parseLegacyTocEntries(input.tableOfContents);
  const resolvedToc: ConvertedBlogTocEntry[] = [];

  const stats = {
    paragraphCount: 0,
    headingCount: 0,
    anchorCount: 0,
    listCount: 0,
    quoteCount: 0,
    calloutCount: 0,
  };

  const introParagraphs = input.introduction
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  for (const para of introParagraphs) {
    children.push(createParagraphNode(para));
    stats.paragraphCount++;
  }

  const orderedSections = [...input.sections].sort(
    (a, b) => a.orderIndex - b.orderIndex
  );

  for (const section of orderedSections) {
    const anchorId = normalizeSectionAnchorId(section.sectionId, section.heading);
    const tocLabel = tocLabelsByAnchor.get(anchorId) || section.heading.trim();

    resolvedToc.push({ anchorId, label: tocLabel });

    children.push(
      createLexicalBlockNode(
        "sectionAnchor",
        {
          anchorId,
          label: tocLabel,
        },
        tocLabel,
        `${section.orderIndex}:${anchorId}`
      )
    );
    stats.anchorCount++;

    children.push(createHeadingNode("h2", section.heading.trim()));
    stats.headingCount++;

    for (const paragraph of section.paragraphs) {
      const cleaned = paragraph.trim();
      if (cleaned) {
        children.push(createParagraphNode(cleaned));
        stats.paragraphCount++;
      }
    }

    const cleanedBullets = section.bulletPoints
      .map((b) => b.trim())
      .filter(Boolean);
    if (cleanedBullets.length > 0) {
      children.push(createBulletListNode(cleanedBullets));
      stats.listCount++;
    }

    if (section.quote && section.quote.trim().length > 0) {
      children.push(createQuoteNode(section.quote.trim()));
      stats.quoteCount++;
    }

    if (section.keyTakeaway && section.keyTakeaway.trim().length > 0) {
      children.push(
        createLexicalBlockNode(
          "callout",
          {
            tone: "highlight",
            heading: "Key Takeaway",
            body: section.keyTakeaway.trim(),
          },
          "Key Takeaway",
          `takeaway:${anchorId}:${section.orderIndex}`
        )
      );
      stats.calloutCount++;
    }
  }

  // Preserve any extra legacy TOC items if no BlogSection existed
  for (const [anchorId, label] of tocLabelsByAnchor.entries()) {
    if (!resolvedToc.some((entry) => entry.anchorId === anchorId)) {
      resolvedToc.push({ anchorId, label });
    }
  }

  return {
    lexicalState: wrapRoot(children),
    tableOfContents: resolvedToc,
    stats,
  };
}

/**
 * Builds clean Lexical rich-text content for a legacy Service's `fullDescription` field.
 */
export function convertLegacyServiceToLexical(
  input: LegacyServiceNarrativeInput
): CmsLexicalEditorState {
  const children: CmsLexicalChildNode[] = [];

  if (input.positioningStatement.trim()) {
    children.push(createParagraphNode(input.positioningStatement.trim()));
  }
  if (input.heroSupportingCopy.trim()) {
    children.push(createParagraphNode(input.heroSupportingCopy.trim()));
  }

  const cleanedCapabilities = input.heroCapabilities
    .map((c) => c.trim())
    .filter(Boolean);
  if (cleanedCapabilities.length > 0) {
    children.push(createHeadingNode("h3", "Core Capabilities"));
    children.push(createBulletListNode(cleanedCapabilities));
  }

  const narrativeSections: Array<{ heading?: string; desc?: string }> = [
    { heading: input.challengesHeading, desc: input.challengesDesc },
    { heading: input.approachHeading, desc: input.approachDesc },
    { heading: input.whyHeading, desc: input.whyDesc },
  ];

  for (const sec of narrativeSections) {
    if (sec.heading?.trim()) {
      children.push(createHeadingNode("h2", sec.heading.trim()));
    }
    if (sec.desc?.trim()) {
      children.push(createParagraphNode(sec.desc.trim()));
    }
  }

  return wrapRoot(children);
}
