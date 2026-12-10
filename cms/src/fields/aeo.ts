import type { Field } from "payload";
import { validateSafeHref } from "@/lib/validation/urls";

export const PAGE_AEO_CONTENT_TYPE_OPTIONS = [
  { label: "Standard Editorial Page", value: "standard" },
  { label: "Educational Guide", value: "guide" },
  { label: "Comparison Guide", value: "comparison" },
  { label: "Case Study Showcase", value: "case-study" },
  { label: "FAQ Resource Hub", value: "faq-hub" },
] as const;

export const BLOG_AEO_CONTENT_TYPE_OPTIONS = [
  { label: "Editorial Article", value: "editorial" },
  { label: "Educational Guide", value: "guide" },
  { label: "Comparison Article", value: "comparison" },
  { label: "Case Study", value: "case-study" },
] as const;

export interface CreateAeoFieldOptions {
  includeContentType?: boolean;
  contentTypeDefault?: string;
  contentTypeOptions?: ReadonlyArray<{ label: string; value: string }>;
}

/**
 * Reusable Answer Engine & Generative Engine Optimization (AEO/GEO) field group
 * shared cleanly across Website Pages, Services, and Blog Posts.
 */
export function createAeoField(options: CreateAeoFieldOptions = {}): Field {
  const {
    includeContentType = false,
    contentTypeDefault = "standard",
    contentTypeOptions = PAGE_AEO_CONTENT_TYPE_OPTIONS,
  } = options;

  const fields: Field[] = [];

  if (includeContentType) {
    fields.push({
      name: "contentType",
      label: "Content Format Classification",
      type: "select",
      defaultValue: contentTypeDefault,
      options: [...contentTypeOptions],
      admin: {
        description:
          "Helps structure headings, citations, and schema appropriately without inventing unsupported content.",
      },
    });
  }

  fields.push(
    {
      name: "directAnswer",
      label: "Direct Answer / Executive Summary",
      type: "textarea",
      maxLength: 600,
      admin: {
        description:
          "Concise 1–3 sentence standalone answer rendered visibly near the top of the page for reader clarity and AI search citations.",
      },
    },
    {
      name: "keyTakeaways",
      label: "Key Takeaways",
      type: "array",
      maxRows: 10,
      admin: {
        description:
          "Concise, factual summary points rendered on the page to clarify scope and key takeaways.",
      },
      fields: [
        {
          name: "text",
          label: "Takeaway Point",
          type: "text",
          required: true,
          maxLength: 220,
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "reviewedBy",
          label: "Reviewed By",
          type: "text",
          maxLength: 120,
          admin: {
            width: "55%",
            description: "Optional name or team reviewing factual accuracy.",
          },
        },
        {
          name: "lastVerifiedAt",
          label: "Last Verified Date",
          type: "date",
          admin: {
            width: "45%",
            date: {
              pickerAppearance: "dayOnly",
            },
            description: "Date factual claims and scope were last reviewed.",
          },
        },
      ],
    },
    {
      name: "references",
      label: "Sources & References",
      type: "array",
      maxRows: 12,
      admin: {
        description:
          "Optional primary documentation or factual reference links supporting guides or comparisons.",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "label",
              label: "Source Label",
              type: "text",
              required: true,
              maxLength: 140,
              admin: { width: "45%" },
            },
            {
              name: "url",
              label: "Reference URL",
              type: "text",
              required: true,
              validate: validateSafeHref,
              admin: { width: "55%" },
            },
          ],
        },
      ],
    }
  );

  return {
    name: "aeo",
    label: "AEO & Answer Structure",
    type: "group",
    admin: {
      description:
        "Structured direct-answer summaries, key takeaways, verification dates, and source citations visible on the page.",
    },
    fields,
  };
}
