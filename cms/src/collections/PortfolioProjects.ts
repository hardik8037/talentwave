import type { CollectionConfig } from "payload";
import {
  createCollectionAuditAfterChangeHook,
  createCollectionAuditAfterDeleteHook,
} from "@/lib/audit/logger";
import {
  buildEditorialCollectionAccess,
  hasPermission,
  type AuthUserLike,
} from "@/lib/auth/permissions";
import { createLegacyIdField } from "@/fields/legacy";
import { createSlugField } from "@/fields/slug";
import { createEditorialFields } from "@/fields/editorial";
import { createSeoField } from "@/fields/seo";
import { cmsRichTextEditor } from "@/lib/lexical/editor";
import {
  createPublishDispatchAfterChangeHook,
  createPublishDispatchAfterDeleteHook,
} from "@/lib/publishing/dispatch";
import { validateSafeHref } from "@/lib/validation/urls";
import {
  createEditorialBeforeChangeHook,
  createPublicReadDefaultDepthHook,
} from "@/lib/workflow/editorial";

export const PORTFOLIO_GROWTH_TRACKS = [
  { label: "India · Local Growth", value: "india" },
  { label: "Australia · Full-Stack", value: "australia" },
  { label: "AI Jewellery Creative", value: "jewellery" },
] as const;

export type PortfolioGrowthTrack = (typeof PORTFOLIO_GROWTH_TRACKS)[number]["value"];

export const PORTFOLIO_TRACK_LABELS: Record<PortfolioGrowthTrack, string> = {
  india: "India · Local Growth",
  australia: "Australia · Full-Stack",
  jewellery: "AI Jewellery Creative",
};

export const PORTFOLIO_SERVICE_OPTIONS = [
  { label: "SEO", value: "SEO" },
  { label: "Web Development", value: "Web Development" },
  { label: "Social Media", value: "Social Media" },
  { label: "Social Media Management", value: "Social Media Management" },
  { label: "Google Ads", value: "Google Ads" },
  { label: "Meta Ads", value: "Meta Ads" },
  { label: "Shopify Development", value: "Shopify Development" },
  { label: "AI Jewellery Shoot", value: "AI Jewellery Shoot" },
  { label: "AI Reels", value: "AI Reels" },
  { label: "Pre-Production", value: "Pre-Production" },
  { label: "Post-Production", value: "Post-Production" },
] as const;

export type PortfolioServiceName = (typeof PORTFOLIO_SERVICE_OPTIONS)[number]["value"];

const DOMAIN_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

function validateOptionalWebsiteUrl(value: unknown): true | string {
  if (value === undefined || value === null || value === "") {
    return true;
  }
  if (typeof value !== "string") {
    return "Client website URL must be a string.";
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "Client website URL must use https:// or http://.";
    }
    return true;
  } catch {
    return "Enter a valid website URL (e.g. https://example.com).";
  }
}

function validateOptionalDomain(value: unknown): true | string {
  if (value === undefined || value === null || value === "") {
    return true;
  }
  if (typeof value !== "string") {
    return "Client domain must be a string.";
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }
  if (!DOMAIN_PATTERN.test(trimmed)) {
    return "Enter a bare domain name without protocol or path (e.g. hotelvdrooms.com).";
  }
  return true;
}

export const PortfolioProjects: CollectionConfig = {
  slug: "portfolio-projects",
  labels: {
    singular: "Portfolio Project",
    plural: "Portfolio Projects",
  },
  admin: {
    group: "Content & Assets",
    useAsTitle: "title",
    defaultColumns: [
      "clientName",
      "clientDomain",
      "growthTrack",
      "editorialStatus",
      "featured",
      "displayOrder",
      "updatedAt",
    ],
    hidden: ({ user }) =>
      !hasPermission(user as AuthUserLike, "portfolioProjects", "view"),
    description:
      "Standalone portfolio projects rendered at https://work.talentwavedigital.com. Publishing here triggers portfolio-only static rebuilds.",
  },
  versions: {
    drafts: true,
  },
  access: buildEditorialCollectionAccess("portfolioProjects"),
  hooks: {
    beforeOperation: [createPublicReadDefaultDepthHook(0)],
    beforeValidate: [
      ({ data }) => {
        if (!data || typeof data !== "object") {
          return data;
        }
        const nextData = { ...data } as Record<string, unknown>;
        const track = nextData.growthTrack as PortfolioGrowthTrack | undefined;
        if (
          track &&
          track in PORTFOLIO_TRACK_LABELS &&
          (typeof nextData.trackLabel !== "string" || !nextData.trackLabel.trim())
        ) {
          nextData.trackLabel = PORTFOLIO_TRACK_LABELS[track];
        }
        if (typeof nextData.clientDomain === "string") {
          const trimmedDomain = nextData.clientDomain.trim();
          nextData.clientDomain = trimmedDomain || null;
        }
        if (typeof nextData.clientWebsiteUrl === "string") {
          const trimmedUrl = nextData.clientWebsiteUrl.trim();
          nextData.clientWebsiteUrl = trimmedUrl || null;
        }
        return nextData;
      },
    ],
    beforeChange: [createEditorialBeforeChangeHook()],
    afterChange: [
      createCollectionAuditAfterChangeHook("Portfolio Project"),
      createPublishDispatchAfterChangeHook("portfolio-projects", "portfolio_publish"),
    ],
    afterDelete: [
      createCollectionAuditAfterDeleteHook("Portfolio Project"),
      createPublishDispatchAfterDeleteHook("portfolio-projects", "portfolio_publish"),
    ],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Overview & Positioning",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "title",
                  label: "Project Title",
                  type: "text",
                  required: true,
                  maxLength: 140,
                  admin: {
                    width: "50%",
                    description: "Display title in the portfolio showcase and CMS.",
                  },
                },
                {
                  name: "clientName",
                  label: "Client / Brand Name",
                  type: "text",
                  required: true,
                  maxLength: 120,
                  admin: {
                    width: "50%",
                  },
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "clientDomain",
                  label: "Client Domain",
                  type: "text",
                  maxLength: 120,
                  validate: validateOptionalDomain,
                  admin: {
                    width: "50%",
                    description: "Optional bare hostname, e.g. itcures.com.au",
                  },
                },
                {
                  name: "clientWebsiteUrl",
                  label: "Client Website URL",
                  type: "text",
                  maxLength: 260,
                  validate: validateOptionalWebsiteUrl,
                  admin: {
                    width: "50%",
                    description: "Optional live client website URL (https://...).",
                  },
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "growthTrack",
                  label: "Growth Track",
                  type: "select",
                  required: true,
                  index: true,
                  options: [...PORTFOLIO_GROWTH_TRACKS],
                  admin: {
                    width: "40%",
                  },
                },
                {
                  name: "trackLabel",
                  label: "Track Display Label",
                  type: "text",
                  maxLength: 80,
                  admin: {
                    width: "30%",
                    description:
                      "Auto-populated from Growth Track when left blank.",
                  },
                },
                {
                  name: "countryMarket",
                  label: "Country / Market",
                  type: "text",
                  required: true,
                  maxLength: 80,
                  admin: {
                    width: "30%",
                    description: "e.g. Surat, India · Australia · Jewellery Brand",
                  },
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "servicesDelivered",
                  label: "Services Delivered",
                  type: "select",
                  hasMany: true,
                  required: true,
                  options: [...PORTFOLIO_SERVICE_OPTIONS],
                  validate: (value) =>
                    Array.isArray(value) && value.length > 0
                      ? true
                      : "Select at least one service delivered.",
                  admin: {
                    width: "65%",
                  },
                },
                {
                  name: "category",
                  label: "Industry / Category",
                  type: "text",
                  maxLength: 80,
                  admin: {
                    width: "35%",
                    description: "Optional sector classification (e.g. Hospitality, Automotive).",
                  },
                },
              ],
            },
            {
              name: "shortDescription",
              label: "Short Description",
              type: "textarea",
              required: true,
              maxLength: 400,
              admin: {
                description:
                  "Concise partnership summary shown on the showcase card and detail modal.",
              },
            },
            {
              name: "detailedDescription",
              label: "Detailed Project Description",
              type: "richText",
              editor: cmsRichTextEditor,
              admin: {
                description:
                  "Optional extended editorial notes or scope breakdown displayed inside the project modal.",
              },
            },
            {
              type: "row",
              fields: [
                {
                  name: "ctaLabel",
                  label: "Optional CTA Label",
                  type: "text",
                  maxLength: 80,
                  admin: {
                    width: "40%",
                    description: "Defaults to 'Request Similar Work' when omitted.",
                  },
                },
                {
                  name: "ctaUrl",
                  label: "Optional CTA URL",
                  type: "text",
                  maxLength: 500,
                  validate: validateSafeHref,
                  admin: {
                    width: "60%",
                    description: "Optional custom https://, mailto:, or relative CTA target.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Visual Media",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "projectLogo",
                  label: "Project / Brand Logo",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    width: "50%",
                    description: "Brand card & modal artwork stored in Media Library (R2/local).",
                  },
                },
                {
                  name: "featuredImage",
                  label: "Featured Showcase Image",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    width: "50%",
                    description: "Optional secondary visual or hero mockup.",
                  },
                },
              ],
            },
            {
              name: "galleryImages",
              label: "Project Gallery",
              type: "array",
              maxRows: 12,
              admin: {
                description: "Optional additional campaign visuals or creative frames.",
              },
              fields: [
                {
                  name: "image",
                  type: "upload",
                  relationTo: "media",
                  required: true,
                },
                {
                  name: "caption",
                  type: "text",
                  maxLength: 160,
                },
              ],
            },
          ],
        },
        {
          label: "SEO Metadata",
          fields: [createSeoField()],
        },
      ],
    },
    createSlugField("title"),
    createLegacyIdField(),
    {
      name: "featured",
      label: "Featured in Showcase",
      type: "checkbox",
      defaultValue: true,
      index: true,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "displayOrder",
      label: "Display Order",
      type: "number",
      defaultValue: 0,
      index: true,
      admin: {
        position: "sidebar",
        description: "Lower numbers appear first in the portfolio grid.",
      },
    },
    ...createEditorialFields(),
  ],
};
