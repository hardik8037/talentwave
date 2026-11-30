import type { Block } from "payload";
import { cmsRichTextEditor } from "@/lib/lexical/editor";
import { validateSafeHref } from "@/lib/validation/urls";

export const HeroSectionBlock: Block = {
  slug: "heroSection",
  labels: {
    singular: "Hero Section",
    plural: "Hero Sections",
  },
  fields: [
    {
      name: "eyebrow",
      type: "text",
      maxLength: 80,
    },
    {
      name: "heading",
      type: "text",
      required: true,
      maxLength: 160,
    },
    {
      name: "subheading",
      type: "textarea",
      maxLength: 400,
    },
    {
      type: "row",
      fields: [
        {
          name: "primaryCtaLabel",
          type: "text",
          maxLength: 50,
          admin: { width: "50%" },
        },
        {
          name: "primaryCtaHref",
          type: "text",
          validate: validateSafeHref,
          admin: { width: "50%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "secondaryCtaLabel",
          type: "text",
          maxLength: 50,
          admin: { width: "50%" },
        },
        {
          name: "secondaryCtaHref",
          type: "text",
          validate: validateSafeHref,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "media",
      type: "upload",
      relationTo: "media",
    },
  ],
};

export const RichContentBlock: Block = {
  slug: "richContent",
  labels: {
    singular: "Rich Content Section",
    plural: "Rich Content Sections",
  },
  fields: [
    {
      name: "sectionTitle",
      type: "text",
      maxLength: 140,
    },
    {
      name: "body",
      type: "richText",
      required: true,
      editor: cmsRichTextEditor,
    },
  ],
};

export const FeatureGridBlock: Block = {
  slug: "featureGrid",
  labels: {
    singular: "Feature / Pillar Grid",
    plural: "Feature / Pillar Grids",
  },
  fields: [
    {
      name: "sectionTitle",
      type: "text",
      required: true,
      maxLength: 140,
    },
    {
      name: "sectionDescription",
      type: "textarea",
      maxLength: 360,
    },
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 12,
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
          maxLength: 100,
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 320,
        },
        {
          name: "tag",
          type: "text",
          maxLength: 40,
        },
      ],
    },
  ],
};

export const ProcessStepsBlock: Block = {
  slug: "processSteps",
  labels: {
    singular: "Process Steps",
    plural: "Process Steps",
  },
  fields: [
    {
      name: "sectionTitle",
      type: "text",
      required: true,
      maxLength: 140,
    },
    {
      name: "steps",
      type: "array",
      minRows: 1,
      maxRows: 10,
      fields: [
        {
          name: "stepLabel",
          type: "text",
          maxLength: 20,
          admin: { description: "e.g., 01, 02, Phase 1" },
        },
        {
          name: "title",
          type: "text",
          required: true,
          maxLength: 100,
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 360,
        },
      ],
    },
  ],
};

export const FaqSectionBlock: Block = {
  slug: "faqSection",
  labels: {
    singular: "FAQ Section",
    plural: "FAQ Sections",
  },
  fields: [
    {
      name: "sectionTitle",
      type: "text",
      defaultValue: "Frequently Asked Questions",
      maxLength: 140,
    },
    {
      name: "faqs",
      type: "array",
      minRows: 1,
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
  ],
};

export const MediaShowcaseBlock: Block = {
  slug: "mediaShowcase",
  labels: {
    singular: "Media Showcase",
    plural: "Media Showcases",
  },
  fields: [
    {
      name: "title",
      type: "text",
      maxLength: 120,
    },
    {
      name: "caption",
      type: "textarea",
      maxLength: 300,
    },
    {
      name: "media",
      type: "upload",
      relationTo: "media",
      required: true,
    },
  ],
};

export const CallToActionBlock: Block = {
  slug: "callToAction",
  labels: {
    singular: "Call To Action",
    plural: "Calls To Action",
  },
  fields: [
    {
      name: "heading",
      type: "text",
      required: true,
      maxLength: 160,
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 360,
    },
    {
      type: "row",
      fields: [
        {
          name: "buttonLabel",
          type: "text",
          required: true,
          maxLength: 50,
          admin: { width: "50%" },
        },
        {
          name: "buttonHref",
          type: "text",
          required: true,
          validate: validateSafeHref,
          admin: { width: "50%" },
        },
      ],
    },
  ],
};

export const PAGE_BLOCKS: Block[] = [
  HeroSectionBlock,
  RichContentBlock,
  FeatureGridBlock,
  ProcessStepsBlock,
  FaqSectionBlock,
  MediaShowcaseBlock,
  CallToActionBlock,
];
