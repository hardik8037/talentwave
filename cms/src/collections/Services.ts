import type { CollectionConfig, Field } from "payload";
import {
  createLivePreviewURL,
  createPreviewURL,
  LIVE_PREVIEW_BREAKPOINTS,
} from "@/lib/preview/url";
import {
  buildEditorialCollectionAccess,
  hasPermission,
  type AuthUserLike,
} from "@/lib/auth/permissions";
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
import { createLegacyIdField } from "@/fields/legacy";
import { createSlugField } from "@/fields/slug";
import { createEditorialFields } from "@/fields/editorial";
import { createSeoField } from "@/fields/seo";
import { createAeoField } from "@/fields/aeo";
import { cmsRichTextEditor } from "@/lib/lexical/editor";

function createSectionIntroGroup(
  name: string,
  label: string,
  includeDescription = true
): Field {
  const fields: Field[] = [
    {
      name: "eyebrow",
      type: "text",
      maxLength: 80,
    },
    {
      name: "heading",
      type: "text",
      maxLength: 180,
    },
  ];

  if (includeDescription) {
    fields.push({
      name: "description",
      type: "textarea",
      maxLength: 500,
    });
  }

  return {
    name,
    label,
    type: "group",
    fields,
  };
}

export const Services: CollectionConfig = {
  slug: "services",
  labels: {
    singular: "Service",
    plural: "Services",
  },
  admin: {
    group: "Content & Assets",
    useAsTitle: "title",
    defaultColumns: [
      "serviceNumber",
      "title",
      "category",
      "editorialStatus",
      "sortOrder",
      "updatedAt",
    ],
    hidden: ({ user }) => !hasPermission(user as AuthUserLike, "services", "view"),
    preview: createPreviewURL("services"),
    livePreview: {
      url: createLivePreviewURL("services"),
      breakpoints: LIVE_PREVIEW_BREAKPOINTS,
    },
  },
  versions: {
    drafts: true,
  },
  access: buildEditorialCollectionAccess("services"),
  hooks: {
    beforeOperation: [createPublicReadDefaultDepthHook(0)],
    beforeChange: [createEditorialBeforeChangeHook()],
    afterChange: [
      createCollectionAuditAfterChangeHook("Service"),
      createPublishDispatchAfterChangeHook("services"),
    ],
    afterDelete: [
      createCollectionAuditAfterDeleteHook("Service"),
      createPublishDispatchAfterDeleteHook("services"),
    ],
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
          maxLength: 140,
          admin: { width: "70%" },
        },
        {
          name: "shortTitle",
          label: "Short Title",
          type: "text",
          maxLength: 60,
          admin: {
            width: "30%",
            description: "Compact title for menus and sibling cards.",
          },
        },
      ],
    },
    createSlugField("title"),
    createLegacyIdField(),
    {
      type: "row",
      fields: [
        {
          name: "category",
          label: "Service Pillar / Category",
          type: "text",
          maxLength: 80,
          admin: { width: "50%" },
        },
        {
          name: "categoryNumber",
          label: "Category Number",
          type: "text",
          maxLength: 10,
          admin: { width: "25%" },
        },
        {
          name: "serviceNumber",
          label: "Service Number",
          type: "text",
          maxLength: 10,
          admin: { width: "25%" },
        },
      ],
    },
    {
      name: "shortDescription",
      label: "Positioning / Short Description",
      type: "textarea",
      required: true,
      maxLength: 320,
    },
    {
      name: "heroSupportingCopy",
      label: "Hero Supporting Copy",
      type: "textarea",
      maxLength: 600,
    },
    {
      name: "heroCapabilities",
      label: "Hero Capability Highlights",
      type: "array",
      maxRows: 12,
      fields: [
        {
          name: "capability",
          type: "text",
          required: true,
          maxLength: 100,
        },
      ],
    },
    {
      name: "fullDescription",
      label: "Full Description",
      type: "richText",
      required: true,
      editor: cmsRichTextEditor,
    },
    {
      type: "row",
      fields: [
        {
          name: "featuredImage",
          label: "Featured Image",
          type: "upload",
          relationTo: "media",
          admin: { width: "60%" },
        },
        {
          name: "icon",
          label: "Icon Key",
          type: "text",
          maxLength: 60,
          admin: {
            width: "40%",
            description: "Icon identifier or token used by frontend presentation.",
          },
        },
      ],
    },
    {
      name: "visualIdentity",
      label: "Presentation & Visual Identity",
      type: "group",
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "accentColor",
              label: "Accent Color",
              type: "text",
              defaultValue: "#0CC0FD",
              maxLength: 40,
              admin: { width: "33%" },
            },
            {
              name: "ambientGlow",
              label: "Ambient Glow CSS",
              type: "text",
              defaultValue: "rgba(12, 192, 253, 0.15)",
              maxLength: 80,
              admin: { width: "34%" },
            },
            {
              name: "diagramType",
              label: "Diagram Type",
              type: "select",
              defaultValue: "funnel",
              options: [
                { label: "Funnel", value: "funnel" },
                { label: "Matrix", value: "matrix" },
                { label: "System", value: "system" },
                { label: "Architecture", value: "architecture" },
                { label: "Workflow", value: "workflow" },
                { label: "Timeline", value: "timeline" },
              ],
              admin: { width: "33%" },
            },
          ],
        },
      ],
    },
    createSectionIntroGroup("challengesSection", "Business Challenges Header"),
    {
      name: "challenges",
      label: "Business Challenges",
      type: "array",
      maxRows: 12,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              maxLength: 140,
              admin: { width: "60%" },
            },
            {
              name: "symptom",
              label: "Observable Symptom",
              type: "text",
              required: true,
              maxLength: 140,
              admin: { width: "40%" },
            },
          ],
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 400,
        },
      ],
    },
    createSectionIntroGroup("capabilitiesSection", "Capabilities & Solution Header"),
    {
      name: "features",
      label: "Capabilities & Features",
      type: "array",
      maxRows: 16,
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
          maxLength: 120,
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 360,
        },
        {
          name: "tags",
          type: "array",
          maxRows: 10,
          fields: [
            {
              name: "tag",
              type: "text",
              required: true,
              maxLength: 60,
            },
          ],
        },
      ],
    },
    createSectionIntroGroup("deliverablesSection", "Deliverables Header"),
    {
      name: "deliverables",
      label: "Service Deliverables",
      type: "array",
      maxRows: 16,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              maxLength: 140,
              admin: { width: "50%" },
            },
            {
              name: "category",
              type: "text",
              required: true,
              maxLength: 80,
              admin: { width: "25%" },
            },
            {
              name: "format",
              type: "text",
              required: true,
              maxLength: 80,
              admin: { width: "25%" },
            },
          ],
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 400,
        },
        {
          name: "items",
          label: "Included Items",
          type: "array",
          maxRows: 16,
          fields: [
            {
              name: "item",
              type: "text",
              required: true,
              maxLength: 160,
            },
          ],
        },
      ],
    },
    createSectionIntroGroup("approachSection", "Methodology / Approach Header"),
    {
      name: "processSteps",
      label: "Delivery Process Steps",
      type: "array",
      maxRows: 10,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "stepNumber",
              label: "Step Label",
              type: "text",
              maxLength: 20,
              admin: { width: "25%" },
            },
            {
              name: "title",
              type: "text",
              required: true,
              maxLength: 120,
              admin: { width: "40%" },
            },
            {
              name: "tagline",
              type: "text",
              maxLength: 140,
              admin: { width: "35%" },
            },
          ],
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 360,
        },
        {
          name: "outcome",
          label: "Expected Outcome",
          type: "textarea",
          maxLength: 300,
        },
      ],
    },
    createSectionIntroGroup("whySection", "Why Talentwave Header"),
    {
      name: "benefits",
      label: "Why Talentwave / Key Benefits",
      type: "array",
      maxRows: 12,
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
          maxLength: 120,
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 320,
        },
        {
          name: "practicalValue",
          label: "Practical Business Value",
          type: "textarea",
          maxLength: 320,
        },
      ],
    },
    createSectionIntroGroup("faqsSection", "FAQs Header", false),
    {
      name: "faqs",
      label: "Service FAQs",
      type: "array",
      maxRows: 20,
      fields: [
        {
          name: "question",
          type: "text",
          required: true,
          maxLength: 220,
        },
        {
          name: "answer",
          type: "textarea",
          required: true,
          maxLength: 1200,
        },
      ],
    },
    {
      name: "relatedServices",
      label: "Related Services",
      type: "relationship",
      relationTo: "services",
      hasMany: true,
      maxDepth: 1,
    },
    {
      name: "sortOrder",
      label: "Sort Order",
      type: "number",
      defaultValue: 0,
      admin: {
        position: "sidebar",
      },
    },
    createAeoField({ includeContentType: false }),
    ...createEditorialFields(),
    createSeoField(),
  ],
};
