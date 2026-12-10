import type { Block } from "payload";
import { cmsRichTextEditor } from "@/lib/lexical/editor";
import { validateSafeEmbedUrl, validateSafeHref } from "@/lib/validation/urls";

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
      type: "row",
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
          maxLength: 160,
          admin: { width: "70%" },
        },
        {
          name: "highlightedWord",
          label: "Highlighted Editorial Phrase",
          type: "text",
          maxLength: 60,
          admin: {
            width: "30%",
            description: "Optional phrase within heading styled in italic cyan.",
          },
        },
      ],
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
      name: "highlights",
      label: "Hero Micro-Highlights",
      type: "array",
      maxRows: 6,
      fields: [
        {
          name: "text",
          type: "text",
          required: true,
          maxLength: 80,
        },
      ],
    },
    {
      name: "sidePanel",
      label: "Hero Side Architecture Panel",
      type: "group",
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "eyebrow",
              type: "text",
              maxLength: 80,
              admin: { width: "50%" },
            },
            {
              name: "title",
              type: "text",
              maxLength: 100,
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "items",
          type: "array",
          maxRows: 5,
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "title",
                  type: "text",
                  required: true,
                  maxLength: 80,
                  admin: { width: "45%" },
                },
                {
                  name: "tagline",
                  type: "text",
                  maxLength: 160,
                  admin: { width: "55%" },
                },
              ],
            },
            {
              name: "bullets",
              type: "array",
              maxRows: 6,
              fields: [
                {
                  name: "label",
                  type: "text",
                  required: true,
                  maxLength: 120,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "media",
          label: "Desktop Image / Visual",
          type: "upload",
          relationTo: "media",
          admin: { width: "50%" },
        },
        {
          name: "mobileMedia",
          label: "Mobile Image Override (Optional)",
          type: "upload",
          relationTo: "media",
          admin: {
            width: "50%",
            description: "Optional responsive artwork tailored for narrow mobile viewports.",
          },
        },
      ],
    },
    {
      name: "directAnswer",
      label: "Hero Direct Answer Callout (Optional)",
      type: "textarea",
      maxLength: 420,
      admin: {
        description:
          "Optional concise summary block rendered cleanly beneath the subheading for AEO clarity.",
      },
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
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
        {
          name: "sectionTag",
          label: "Section Index Tag",
          type: "text",
          maxLength: 60,
          admin: { width: "35%" },
        },
        {
          name: "maxWidth",
          label: "Reading Width",
          type: "select",
          defaultValue: "narrow",
          options: [
            { label: "Editorial Column (max-w-4xl)", value: "narrow" },
            { label: "Wide Container (container-fluid)", value: "wide" },
          ],
          admin: { width: "30%" },
        },
      ],
    },
    {
      name: "sectionTitle",
      type: "text",
      maxLength: 140,
    },
    {
      name: "directAnswer",
      label: "Direct Answer Summary Callout (Optional)",
      type: "textarea",
      maxLength: 500,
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
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 100,
          admin: { width: "40%" },
        },
        {
          name: "sectionTag",
          label: "Section Index Tag",
          type: "text",
          maxLength: 60,
          admin: { width: "30%" },
        },
        {
          name: "layoutVariant",
          label: "Layout Variant",
          type: "select",
          defaultValue: "pillars-3",
          options: [
            { label: "3-Column Strategic Pillars", value: "pillars-3" },
            { label: "Interactive Disciplines Architecture", value: "disciplines-interactive" },
            { label: "Homepage 5-Category Services Overview", value: "services-pillars" },
          ],
          admin: { width: "30%" },
        },
      ],
    },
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
      type: "row",
      fields: [
        {
          name: "primaryLinkLabel",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
        {
          name: "primaryLinkHref",
          type: "text",
          validate: validateSafeHref,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 12,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "stepLabel",
              label: "Step / Index Label",
              type: "text",
              maxLength: 40,
              admin: { width: "30%" },
            },
            {
              name: "title",
              type: "text",
              required: true,
              maxLength: 100,
              admin: { width: "40%" },
            },
            {
              name: "tag",
              type: "text",
              maxLength: 40,
              admin: { width: "30%" },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "role",
              type: "text",
              maxLength: 80,
              admin: { width: "50%" },
            },
            {
              name: "iconKey",
              label: "Icon Key",
              type: "text",
              maxLength: 40,
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 320,
        },
        {
          type: "row",
          fields: [
            {
              name: "inputsFrom",
              type: "text",
              maxLength: 160,
              admin: { width: "50%" },
            },
            {
              name: "compoundsWith",
              type: "text",
              maxLength: 160,
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "businessImpact",
          type: "textarea",
          maxLength: 300,
        },
        {
          name: "href",
          label: "Target Link",
          type: "text",
          validate: validateSafeHref,
        },
        {
          name: "highlights",
          label: "Sub-Items / Pillars",
          type: "array",
          maxRows: 8,
          fields: [
            {
              name: "label",
              type: "text",
              required: true,
              maxLength: 100,
            },
          ],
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
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 100,
          admin: { width: "40%" },
        },
        {
          name: "sectionTag",
          label: "Section Index Tag",
          type: "text",
          maxLength: 60,
          admin: { width: "30%" },
        },
        {
          name: "layoutVariant",
          label: "Layout Variant",
          type: "select",
          defaultValue: "timeline",
          options: [
            { label: "4-Stage Connected Timeline", value: "timeline" },
            { label: "Interactive Delivery System", value: "interactive-tabs" },
            { label: "3-Step Onboarding Cards", value: "cards-3" },
          ],
          admin: { width: "30%" },
        },
      ],
    },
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
      name: "steps",
      type: "array",
      minRows: 1,
      maxRows: 10,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "stepLabel",
              type: "text",
              maxLength: 20,
              admin: {
                width: "25%",
                description: "e.g., 01, 02, Phase 1",
              },
            },
            {
              name: "title",
              type: "text",
              required: true,
              maxLength: 100,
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
          maxLength: 420,
        },
        {
          type: "row",
          fields: [
            {
              name: "deliverable",
              type: "text",
              maxLength: 180,
              admin: { width: "65%" },
            },
            {
              name: "iconKey",
              type: "text",
              maxLength: 40,
              admin: { width: "35%" },
            },
          ],
        },
        {
          name: "focusItems",
          label: "Key Activities / Focus Points",
          type: "array",
          maxRows: 8,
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
  ],
};

export const ComparisonTableBlock: Block = {
  slug: "comparisonTable",
  labels: {
    singular: "Comparison Table",
    plural: "Comparison Tables",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 100,
          admin: { width: "50%" },
        },
        {
          name: "sectionTag",
          label: "Section Index Tag",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
          maxLength: 160,
          admin: { width: "65%" },
        },
        {
          name: "highlightedPhrase",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
      ],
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
          name: "leftColumnLabel",
          type: "text",
          defaultValue: "Talentwave Connected Model",
          maxLength: 80,
          admin: { width: "50%" },
        },
        {
          name: "rightColumnLabel",
          type: "text",
          defaultValue: "Traditional Agency Silos",
          maxLength: 80,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "rows",
      type: "array",
      minRows: 1,
      maxRows: 10,
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
          maxLength: 120,
        },
        {
          name: "connectedApproach",
          type: "textarea",
          required: true,
          maxLength: 360,
        },
        {
          name: "traditionalAgency",
          type: "textarea",
          required: true,
          maxLength: 360,
        },
      ],
    },
  ],
};

export const PrincipleRowsBlock: Block = {
  slug: "principleRows",
  labels: {
    singular: "Principle Rows",
    plural: "Principle Rows",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 100,
          admin: { width: "50%" },
        },
        {
          name: "sectionTag",
          label: "Section Index Tag",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
          maxLength: 160,
          admin: { width: "65%" },
        },
        {
          name: "highlightedPhrase",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
      ],
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 360,
    },
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 10,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "stepLabel",
              type: "text",
              maxLength: 20,
              admin: { width: "20%" },
            },
            {
              name: "title",
              type: "text",
              required: true,
              maxLength: 140,
              admin: { width: "50%" },
            },
            {
              name: "tag",
              type: "text",
              maxLength: 60,
              admin: { width: "30%" },
            },
          ],
        },
        {
          name: "statement",
          type: "text",
          maxLength: 200,
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 420,
        },
      ],
    },
  ],
};

export const CaseShowcaseBlock: Block = {
  slug: "caseShowcase",
  labels: {
    singular: "Case Showcase",
    plural: "Case Showcases",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 100,
          admin: { width: "50%" },
        },
        {
          name: "sectionTag",
          label: "Section Index Tag",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
      ],
    },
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
          name: "ctaLabel",
          type: "text",
          maxLength: 50,
          admin: { width: "50%" },
        },
        {
          name: "ctaHref",
          type: "text",
          validate: validateSafeHref,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "cases",
      type: "array",
      maxRows: 8,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "number",
              type: "text",
              maxLength: 10,
              admin: { width: "20%" },
            },
            {
              name: "categoryKey",
              type: "select",
              defaultValue: "web",
              options: [
                { label: "Web Engineering", value: "web" },
                { label: "Paid Advertising", value: "ads" },
                { label: "Brand & Creative", value: "brand" },
                { label: "AI & Automation", value: "ai" },
              ],
              admin: { width: "30%" },
            },
            {
              name: "categoryLabel",
              type: "text",
              maxLength: 60,
              admin: { width: "50%" },
            },
          ],
        },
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
              name: "clientArchetype",
              type: "text",
              maxLength: 100,
              admin: { width: "40%" },
            },
          ],
        },
        {
          name: "tagline",
          type: "text",
          maxLength: 200,
        },
        {
          name: "description",
          type: "textarea",
          required: true,
          maxLength: 420,
        },
        {
          type: "row",
          fields: [
            {
              name: "primaryMetric",
              type: "text",
              maxLength: 60,
              admin: { width: "33%" },
            },
            {
              name: "secondaryMetric",
              type: "text",
              maxLength: 60,
              admin: { width: "33%" },
            },
            {
              name: "badgeText",
              type: "text",
              maxLength: 60,
              admin: { width: "34%" },
            },
          ],
        },
        {
          name: "deliverables",
          type: "array",
          maxRows: 8,
          fields: [
            {
              name: "label",
              type: "text",
              required: true,
              maxLength: 80,
            },
          ],
        },
        {
          name: "href",
          type: "text",
          validate: validateSafeHref,
        },
        {
          name: "previewMedia",
          type: "upload",
          relationTo: "media",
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
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "45%" },
        },
        {
          name: "sectionTitle",
          type: "text",
          defaultValue: "Frequently Asked Questions",
          maxLength: 140,
          admin: { width: "55%" },
        },
      ],
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 360,
    },
    {
      name: "emitFaqSchema",
      label: "Emit FAQPage JSON-LD Structured Data",
      type: "checkbox",
      defaultValue: true,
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
      name: "badgeText",
      type: "text",
      maxLength: 80,
    },
    {
      type: "row",
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
          maxLength: 160,
          admin: { width: "65%" },
        },
        {
          name: "highlightedPhrase",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
      ],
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
    {
      type: "row",
      fields: [
        {
          name: "secondaryButtonLabel",
          type: "text",
          maxLength: 50,
          admin: { width: "50%" },
        },
        {
          name: "secondaryButtonHref",
          type: "text",
          validate: validateSafeHref,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "showContactMeta",
      label: "Display Email & Response SLA Strip",
      type: "checkbox",
      defaultValue: true,
    },
  ],
};

export const NewsletterSectionBlock: Block = {
  slug: "newsletterSection",
  labels: {
    singular: "Newsletter Section",
    plural: "Newsletter Sections",
  },
  fields: [
    {
      name: "badgeText",
      type: "text",
      maxLength: 80,
    },
    {
      type: "row",
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
          maxLength: 160,
          admin: { width: "65%" },
        },
        {
          name: "highlightedPhrase",
          type: "text",
          maxLength: 60,
          admin: { width: "35%" },
        },
      ],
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
          name: "emailPlaceholder",
          type: "text",
          defaultValue: "Enter your work email",
          maxLength: 80,
          admin: { width: "50%" },
        },
        {
          name: "submitLabel",
          type: "text",
          defaultValue: "Subscribe",
          maxLength: 40,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "privacyNote",
      type: "text",
      maxLength: 200,
    },
    {
      name: "isSubscriptionEnabled",
      label: "Enable Live Subscription Submission",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          "Keep disabled until an active Email Service Provider integration is connected.",
      },
    },
  ],
};

export const ContactFormSectionBlock: Block = {
  slug: "contactFormSection",
  labels: {
    singular: "Contact Form Configuration",
    plural: "Contact Form Configurations",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "50%" },
        },
        {
          name: "sectionTag",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
      ],
    },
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
          name: "formTitle",
          type: "text",
          maxLength: 100,
          admin: { width: "50%" },
        },
        {
          name: "submitButtonLabel",
          type: "text",
          defaultValue: "Send Inquiry",
          maxLength: 50,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "formSubtitle",
      type: "textarea",
      maxLength: 240,
    },
    {
      type: "row",
      fields: [
        {
          name: "successHeading",
          type: "text",
          maxLength: 100,
          admin: { width: "40%" },
        },
        {
          name: "successMessage",
          type: "textarea",
          maxLength: 300,
          admin: { width: "60%" },
        },
      ],
    },
    {
      name: "serviceOptions",
      type: "array",
      maxRows: 20,
      fields: [
        {
          name: "label",
          type: "text",
          required: true,
          maxLength: 80,
        },
      ],
    },
    {
      name: "budgetOptions",
      type: "array",
      maxRows: 12,
      fields: [
        {
          name: "label",
          type: "text",
          required: true,
          maxLength: 80,
        },
      ],
    },
    {
      name: "showStudioDetails",
      label: "Show Studio Details & Live Clock Column",
      type: "checkbox",
      defaultValue: true,
    },
  ],
};

export const ImageTextSectionBlock: Block = {
  slug: "imageTextSection",
  labels: {
    singular: "Image & Text Section",
    plural: "Image & Text Sections",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
        {
          name: "sectionTag",
          label: "Section Index Tag",
          type: "text",
          maxLength: 60,
          admin: { width: "35%" },
        },
        {
          name: "alignment",
          label: "Visual Alignment",
          type: "select",
          defaultValue: "image-right",
          options: [
            { label: "Visual Right / Copy Left", value: "image-right" },
            { label: "Visual Left / Copy Right", value: "image-left" },
          ],
          admin: { width: "30%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
          maxLength: 160,
          admin: { width: "65%" },
        },
        {
          name: "highlightedPhrase",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
      ],
    },
    {
      name: "copy",
      label: "Section Copy",
      type: "richText",
      required: true,
      editor: cmsRichTextEditor,
    },
    {
      type: "row",
      fields: [
        {
          name: "desktopMedia",
          label: "Desktop Image",
          type: "upload",
          relationTo: "media",
          required: true,
          admin: { width: "50%" },
        },
        {
          name: "mobileMedia",
          label: "Mobile Image Override (Optional)",
          type: "upload",
          relationTo: "media",
          admin: { width: "50%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "ctaLabel",
          type: "text",
          maxLength: 50,
          admin: { width: "50%" },
        },
        {
          name: "ctaHref",
          type: "text",
          validate: validateSafeHref,
          admin: { width: "50%" },
        },
      ],
    },
  ],
};

export const ImageGalleryBlock: Block = {
  slug: "imageGallery",
  labels: {
    singular: "Image Gallery",
    plural: "Image Galleries",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
        {
          name: "sectionTag",
          type: "text",
          maxLength: 60,
          admin: { width: "35%" },
        },
        {
          name: "columns",
          type: "select",
          defaultValue: "3",
          options: [
            { label: "2 Columns", value: "2" },
            { label: "3 Columns", value: "3" },
            { label: "4 Columns", value: "4" },
          ],
          admin: { width: "30%" },
        },
      ],
    },
    {
      name: "heading",
      type: "text",
      maxLength: 160,
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 360,
    },
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 16,
      fields: [
        {
          name: "title",
          type: "text",
          maxLength: 100,
        },
        {
          name: "caption",
          type: "textarea",
          maxLength: 260,
        },
        {
          type: "row",
          fields: [
            {
              name: "desktopMedia",
              label: "Desktop Image",
              type: "upload",
              relationTo: "media",
              required: true,
              admin: { width: "50%" },
            },
            {
              name: "mobileMedia",
              label: "Mobile Image (Optional)",
              type: "upload",
              relationTo: "media",
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "href",
          label: "Optional Link URL",
          type: "text",
          validate: validateSafeHref,
        },
      ],
    },
  ],
};

export const ServicesShowcaseBlock: Block = {
  slug: "servicesShowcase",
  labels: {
    singular: "Services Grid Showcase",
    plural: "Services Grid Showcases",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
        {
          name: "sectionTag",
          type: "text",
          maxLength: 60,
          admin: { width: "35%" },
        },
        {
          name: "layoutVariant",
          label: "Layout Style",
          type: "select",
          defaultValue: "cards-grid",
          options: [
            { label: "Compact Practice Cards Grid", value: "cards-grid" },
            { label: "Pillar Categories Directory", value: "pillars-directory" },
          ],
          admin: { width: "30%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
          maxLength: 160,
          admin: { width: "65%" },
        },
        {
          name: "highlightedPhrase",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
      ],
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 360,
    },
    {
      name: "useAllPublishedServices",
      label: "Include All Published CMS Services Automatically",
      type: "checkbox",
      defaultValue: true,
    },
    {
      name: "selectedServices",
      label: "Or Curate Specific Published Services",
      type: "relationship",
      relationTo: "services",
      hasMany: true,
      maxDepth: 1,
      admin: {
        condition: (_, siblingData) => siblingData?.useAllPublishedServices === false,
      },
    },
    {
      type: "row",
      fields: [
        {
          name: "ctaLabel",
          type: "text",
          maxLength: 50,
          admin: { width: "50%" },
        },
        {
          name: "ctaHref",
          type: "text",
          validate: validateSafeHref,
          admin: { width: "50%" },
        },
      ],
    },
  ],
};

export const StatisticsSectionBlock: Block = {
  slug: "statisticsSection",
  labels: {
    singular: "Statistics / Proof Metrics",
    plural: "Statistics / Proof Metrics",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "50%" },
        },
        {
          name: "sectionTag",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "heading",
      type: "text",
      maxLength: 160,
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 360,
    },
    {
      name: "metrics",
      type: "array",
      minRows: 1,
      maxRows: 8,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "value",
              label: "Metric Value",
              type: "text",
              required: true,
              maxLength: 30,
              admin: { width: "35%" },
            },
            {
              name: "label",
              label: "Metric Label",
              type: "text",
              required: true,
              maxLength: 80,
              admin: { width: "65%" },
            },
          ],
        },
        {
          name: "context",
          label: "Scope / Context Note",
          type: "text",
          maxLength: 160,
        },
        {
          name: "sourceNote",
          label: "Verification Methodology / Timeframe",
          type: "text",
          maxLength: 180,
          admin: {
            description:
              "Only publish factual metrics backed by verifiable scope or timeframe notes.",
          },
        },
      ],
    },
  ],
};

export const TestimonialsSectionBlock: Block = {
  slug: "testimonialsSection",
  labels: {
    singular: "Testimonials Section",
    plural: "Testimonials Sections",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "50%" },
        },
        {
          name: "sectionTag",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "heading",
      type: "text",
      maxLength: 160,
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 360,
    },
    {
      name: "items",
      label: "Verified Client Testimonials",
      type: "array",
      maxRows: 12,
      fields: [
        {
          name: "quote",
          type: "textarea",
          required: true,
          maxLength: 600,
        },
        {
          type: "row",
          fields: [
            {
              name: "authorName",
              type: "text",
              required: true,
              maxLength: 100,
              admin: { width: "34%" },
            },
            {
              name: "authorRole",
              type: "text",
              maxLength: 100,
              admin: { width: "33%" },
            },
            {
              name: "company",
              type: "text",
              maxLength: 100,
              admin: { width: "33%" },
            },
          ],
        },
        {
          name: "verifiedPermission",
          label: "Verified Client Publication Permission",
          type: "checkbox",
          defaultValue: false,
          admin: {
            description:
              "Unverified testimonials are never rendered publicly to enforce content integrity.",
          },
        },
      ],
    },
  ],
};

export const PricingSectionBlock: Block = {
  slug: "pricingSection",
  labels: {
    singular: "Pricing / Engagement Models",
    plural: "Pricing / Engagement Models",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "50%" },
        },
        {
          name: "sectionTag",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
          maxLength: 160,
          admin: { width: "65%" },
        },
        {
          name: "highlightedPhrase",
          type: "text",
          maxLength: 80,
          admin: { width: "35%" },
        },
      ],
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 360,
    },
    {
      name: "tiers",
      type: "array",
      minRows: 1,
      maxRows: 6,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "name",
              type: "text",
              required: true,
              maxLength: 80,
              admin: { width: "45%" },
            },
            {
              name: "badge",
              type: "text",
              maxLength: 40,
              admin: { width: "30%" },
            },
            {
              name: "highlighted",
              label: "Featured Tier",
              type: "checkbox",
              defaultValue: false,
              admin: { width: "25%" },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "priceLabel",
              label: "Pricing / Scope Label",
              type: "text",
              required: true,
              maxLength: 60,
              admin: { width: "50%" },
            },
            {
              name: "billingPeriod",
              label: "Cadence / Model",
              type: "text",
              maxLength: 50,
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "description",
          type: "textarea",
          maxLength: 320,
        },
        {
          name: "features",
          type: "array",
          maxRows: 12,
          fields: [
            {
              name: "label",
              type: "text",
              required: true,
              maxLength: 140,
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "ctaLabel",
              type: "text",
              maxLength: 50,
              admin: { width: "50%" },
            },
            {
              name: "ctaHref",
              type: "text",
              validate: validateSafeHref,
              admin: { width: "50%" },
            },
          ],
        },
      ],
    },
  ],
};

export const LogoShowcaseBlock: Block = {
  slug: "logoShowcase",
  labels: {
    singular: "Logo / Client Showcase",
    plural: "Logo / Client Showcases",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "50%" },
        },
        {
          name: "sectionTag",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "heading",
      type: "text",
      maxLength: 140,
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 320,
    },
    {
      name: "logos",
      label: "Verified Client / Partner Logos",
      type: "array",
      minRows: 1,
      maxRows: 20,
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "name",
              type: "text",
              required: true,
              maxLength: 100,
              admin: { width: "45%" },
            },
            {
              name: "categoryTag",
              type: "text",
              maxLength: 60,
              admin: { width: "25%" },
            },
            {
              name: "href",
              type: "text",
              validate: validateSafeHref,
              admin: { width: "30%" },
            },
          ],
        },
        {
          name: "logo",
          label: "Logo Asset",
          type: "upload",
          relationTo: "media",
          required: true,
        },
      ],
    },
  ],
};

export const VideoSectionBlock: Block = {
  slug: "videoSection",
  labels: {
    singular: "Video Section",
    plural: "Video Sections",
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "eyebrow",
          type: "text",
          maxLength: 80,
          admin: { width: "50%" },
        },
        {
          name: "sectionTag",
          type: "text",
          maxLength: 60,
          admin: { width: "50%" },
        },
      ],
    },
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
          name: "sourceType",
          type: "select",
          defaultValue: "external",
          options: [
            { label: "Allowlisted Video Embed (YouTube / Vimeo / Loom)", value: "external" },
            { label: "Poster + External Watch Link", value: "poster-link" },
          ],
          admin: { width: "45%" },
        },
        {
          name: "durationLabel",
          type: "text",
          maxLength: 30,
          admin: { width: "20%" },
        },
        {
          name: "externalVideoUrl",
          label: "HTTPS Video / Embed URL",
          type: "text",
          validate: (value: unknown) => {
            if (value === undefined || value === null || value === "") {
              return true;
            }
            return validateSafeEmbedUrl(value);
          },
          admin: { width: "35%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "posterDesktop",
          label: "Desktop Poster Image",
          type: "upload",
          relationTo: "media",
          admin: { width: "50%" },
        },
        {
          name: "posterMobile",
          label: "Mobile Poster Override (Optional)",
          type: "upload",
          relationTo: "media",
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "transcriptSummary",
      label: "Video Key Summary / Transcript Note",
      type: "textarea",
      maxLength: 800,
    },
  ],
};

export const PAGE_BLOCKS: Block[] = [
  HeroSectionBlock,
  RichContentBlock,
  ImageTextSectionBlock,
  ImageGalleryBlock,
  ServicesShowcaseBlock,
  FeatureGridBlock,
  ProcessStepsBlock,
  ComparisonTableBlock,
  PrincipleRowsBlock,
  StatisticsSectionBlock,
  TestimonialsSectionBlock,
  CaseShowcaseBlock,
  PricingSectionBlock,
  FaqSectionBlock,
  LogoShowcaseBlock,
  VideoSectionBlock,
  MediaShowcaseBlock,
  CallToActionBlock,
  NewsletterSectionBlock,
  ContactFormSectionBlock,
];