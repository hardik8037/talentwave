import type { CollectionConfig } from "payload";
import {
  createLivePreviewURL,
  createPreviewURL,
  LIVE_PREVIEW_BREAKPOINTS,
} from "@/lib/preview/url";
import { buildEditorialCollectionAccess, hasPermission, type AuthUserLike } from "@/lib/auth/permissions";
import {
  createCollectionAuditAfterChangeHook,
  createCollectionAuditAfterDeleteHook,
} from "@/lib/audit/logger";
import {
  createPublishDispatchAfterChangeHook,
  createPublishDispatchAfterDeleteHook,
} from "@/lib/publishing/dispatch";
import {
  createEditorialBeforeChangeHook,
  createPublicReadDefaultDepthHook,
} from "@/lib/workflow/editorial";
import { createSlugField } from "@/fields/slug";
import { createEditorialFields } from "@/fields/editorial";
import { createSeoField } from "@/fields/seo";
import { createAeoField, PAGE_AEO_CONTENT_TYPE_OPTIONS } from "@/fields/aeo";
import { cmsRichTextEditor } from "@/lib/lexical/editor";
import { PAGE_BLOCKS } from "@/fields/pageBlocks";
import { validateSafeHref } from "@/lib/validation/urls";

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: {
    singular: "Page",
    plural: "Website Pages",
  },
  admin: {
    group: "Content & Assets",
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "pageTemplate", "editorialStatus", "updatedAt"],
    hidden: ({ user }) => !hasPermission(user as AuthUserLike, "pages", "view"),
    preview: createPreviewURL("pages"),
    livePreview: {
      url: createLivePreviewURL("pages"),
      breakpoints: LIVE_PREVIEW_BREAKPOINTS,
    },
  },
  versions: {
    drafts: true,
  },
  access: buildEditorialCollectionAccess("pages"),
  hooks: {
    beforeOperation: [createPublicReadDefaultDepthHook(0)],
    beforeChange: [createEditorialBeforeChangeHook()],
    afterChange: [
      createCollectionAuditAfterChangeHook("Page"),
      createPublishDispatchAfterChangeHook("pages"),
    ],
    afterDelete: [
      createCollectionAuditAfterDeleteHook("Page"),
      createPublishDispatchAfterDeleteHook("pages"),
    ],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      maxLength: 140,
      hooks: {
        beforeDuplicate: [
          ({ value }) => {
            if (typeof value === "string" && value.trim().length > 0) {
              const trimmed = value.trim();
              return trimmed.endsWith("(Copy)")
                ? trimmed
                : `${trimmed.slice(0, 130)} (Copy)`;
            }
            return "Untitled Page (Copy)";
          },
        ],
      },
    },
    createSlugField("title"),
    {
      name: "pageTemplate",
      label: "Page Template",
      type: "select",
      required: true,
      defaultValue: "standard",
      options: [
        { label: "Standard Editorial Page", value: "standard" },
        { label: "Home Page", value: "home" },
        { label: "About Page", value: "about" },
        { label: "Services Overview", value: "services-overview" },
        { label: "Blog Overview", value: "blog-overview" },
        { label: "Contact Page", value: "contact" },
        { label: "Legal / Policy Page", value: "legal" },
      ],
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "summary",
      type: "textarea",
      maxLength: 320,
    },
    {
      name: "heroConfig",
      label: "3D Homepage Hero Overlay Copy",
      type: "group",
      admin: {
        condition: (data) => data?.pageTemplate === "home",
        description:
          "Controls the editorial text overlay on the Homepage 3D Hero without altering the Three.js scene.",
      },
      fields: [
        {
          name: "topTag",
          label: "Top Micro-Label",
          type: "text",
          maxLength: 100,
        },
        {
          type: "row",
          fields: [
            {
              name: "leftWord",
              label: "Left Hero Headline Word",
              type: "text",
              maxLength: 40,
              admin: { width: "50%" },
            },
            {
              name: "rightWord",
              label: "Right Hero Headline Word",
              type: "text",
              maxLength: 40,
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "manifestoBadge",
          label: "Manifesto Badge Label",
          type: "text",
          maxLength: 60,
        },
        {
          name: "manifestoHeading",
          label: "Manifesto Headline",
          type: "textarea",
          maxLength: 320,
        },
        {
          name: "manifestoBody",
          label: "Manifesto Supporting Copy",
          type: "textarea",
          maxLength: 320,
        },
        {
          type: "row",
          fields: [
            {
              name: "cornerPillars",
              label: "Corner Discipline Line",
              type: "text",
              maxLength: 80,
              admin: { width: "40%" },
            },
            {
              name: "ctaLabel",
              label: "Corner CTA Label",
              type: "text",
              maxLength: 40,
              admin: { width: "30%" },
            },
            {
              name: "ctaHref",
              label: "Corner CTA Link",
              type: "text",
              validate: validateSafeHref,
              admin: { width: "30%" },
            },
          ],
        },
      ],
    },
    {
      name: "legalMeta",
      label: "Legal Document Metadata",
      type: "group",
      admin: {
        condition: (data) => data?.pageTemplate === "legal",
        description:
          "Badge and effective date labels rendered in the legal page header.",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "badgeLabel",
              type: "text",
              maxLength: 60,
              admin: { width: "34%" },
            },
            {
              name: "lastUpdatedLabel",
              type: "text",
              maxLength: 60,
              admin: { width: "33%" },
            },
            {
              name: "effectiveDateLabel",
              type: "text",
              maxLength: 60,
              admin: { width: "33%" },
            },
          ],
        },
        {
          name: "showContactCard",
          label: "Show Official Contact Box at Bottom",
          type: "checkbox",
          defaultValue: true,
        },
      ],
    },
    {
      name: "content",
      label: "Primary Rich Content",
      type: "richText",
      editor: cmsRichTextEditor,
    },
    {
      name: "sections",
      label: "Modular Page Sections",
      type: "blocks",
      blocks: PAGE_BLOCKS,
    },
    createAeoField({
      includeContentType: true,
      contentTypeDefault: "standard",
      contentTypeOptions: PAGE_AEO_CONTENT_TYPE_OPTIONS,
    }),
    ...createEditorialFields(),
    createSeoField(),
  ],
};
