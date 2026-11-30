import type { Block } from "payload";
import {
  AlignFeature,
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  ChecklistFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineCodeFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  StrikethroughFeature,
  UnderlineFeature,
  UnorderedListFeature,
  UploadFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical";
import { validateSafeEmbedUrl, validateSafeHref } from "@/lib/validation/urls";

const CalloutBlock: Block = {
  slug: "callout",
  labels: {
    singular: "Callout",
    plural: "Callouts",
  },
  fields: [
    {
      name: "tone",
      type: "select",
      required: true,
      defaultValue: "info",
      options: [
        { label: "Informational", value: "info" },
        { label: "Highlight", value: "highlight" },
        { label: "Warning", value: "warning" },
      ],
    },
    {
      name: "heading",
      type: "text",
      maxLength: 140,
    },
    {
      name: "body",
      type: "textarea",
      required: true,
      maxLength: 1200,
    },
  ],
};

const KeyTakeawaysBlock: Block = {
  slug: "keyTakeaways",
  labels: {
    singular: "Key Takeaways",
    plural: "Key Takeaways",
  },
  fields: [
    {
      name: "heading",
      type: "text",
      defaultValue: "Key Takeaways",
      maxLength: 120,
    },
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 10,
      fields: [
        {
          name: "point",
          type: "text",
          required: true,
          maxLength: 240,
        },
      ],
    },
  ],
};

const SectionAnchorBlock: Block = {
  slug: "sectionAnchor",
  labels: {
    singular: "Section Anchor",
    plural: "Section Anchors",
  },
  fields: [
    {
      name: "anchorId",
      label: "Section Anchor ID",
      type: "text",
      required: true,
      maxLength: 100,
      validate: (value: unknown) => {
        if (typeof value !== "string" || value.trim().length === 0) {
          return "Anchor ID is required.";
        }
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
          return "Anchor ID must be lowercase kebab-case.";
        }
        return true;
      },
    },
    {
      name: "label",
      label: "Table of Contents Label",
      type: "text",
      maxLength: 140,
    },
  ],
};

const SafeEmbedBlock: Block = {
  slug: "safeEmbed",
  labels: {
    singular: "Safe Media Embed",
    plural: "Safe Media Embeds",
  },
  fields: [
    {
      name: "embedUrl",
      label: "Embed URL",
      type: "text",
      required: true,
      validate: validateSafeEmbedUrl,
      admin: {
        description: "Allowlisted HTTPS providers only (YouTube, Vimeo, or Loom).",
      },
    },
    {
      name: "title",
      label: "Accessible Title",
      type: "text",
      required: true,
      maxLength: 120,
    },
    {
      name: "caption",
      type: "text",
      maxLength: 200,
    },
  ],
};

/**
 * Shared structured Lexical editor for BlogPosts and Pages.
 * Disallows arbitrary raw HTML/script embeds and limits heading hierarchy to h2-h4.
 */
export const cmsRichTextEditor = lexicalEditor({
  features: () => [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ["h2", "h3", "h4"] }),
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    StrikethroughFeature(),
    InlineCodeFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    ChecklistFeature(),
    BlockquoteFeature(),
    HorizontalRuleFeature(),
    AlignFeature(),
    LinkFeature({
      fields: ({ defaultFields }) =>
        defaultFields.map((field) => {
          if (
            field.type === "text" &&
            "name" in field &&
            field.name === "url"
          ) {
            return {
              ...field,
              validate: (value: unknown) => validateSafeHref(value),
            };
          }
          return field;
        }),
    }),
    UploadFeature({
      collections: {
        media: {
          fields: [
            {
              name: "caption",
              label: "Inline Caption",
              type: "text",
              maxLength: 200,
            },
          ],
        },
      },
    }),
    BlocksFeature({
      blocks: [SectionAnchorBlock, CalloutBlock, KeyTakeawaysBlock, SafeEmbedBlock],
    }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
});
