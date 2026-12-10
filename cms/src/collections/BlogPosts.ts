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
import { createEditorialBeforeChangeHook } from "@/lib/workflow/editorial";
import { createLegacyIdField } from "@/fields/legacy";
import { createSlugField } from "@/fields/slug";
import { createEditorialFields } from "@/fields/editorial";
import { createSeoField } from "@/fields/seo";
import { BLOG_AEO_CONTENT_TYPE_OPTIONS, createAeoField } from "@/fields/aeo";
import { cmsRichTextEditor } from "@/lib/lexical/editor";
import { validateSafeHref } from "@/lib/validation/urls";

export const BlogPosts: CollectionConfig = {
  slug: "blog-posts",
  labels: {
    singular: "Blog Post",
    plural: "Blog Posts",
  },
  admin: {
    group: "Content & Assets",
    useAsTitle: "title",
    defaultColumns: ["title", "category", "editorialStatus", "featured", "publishedAt"],
    hidden: ({ user }) => !hasPermission(user as AuthUserLike, "blogs", "view"),
    preview: createPreviewURL("blog-posts"),
    livePreview: {
      url: createLivePreviewURL("blog-posts"),
      breakpoints: LIVE_PREVIEW_BREAKPOINTS,
    },
  },
  versions: {
    drafts: true,
  },
  access: buildEditorialCollectionAccess("blogs"),
  hooks: {
    beforeChange: [createEditorialBeforeChangeHook()],
    afterChange: [
      createCollectionAuditAfterChangeHook("Blog Post"),
      createPublishDispatchAfterChangeHook("blog-posts"),
    ],
    afterDelete: [
      createCollectionAuditAfterDeleteHook("Blog Post"),
      createPublishDispatchAfterDeleteHook("blog-posts"),
    ],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      maxLength: 180,
    },
    createSlugField("title"),
    createLegacyIdField(),
    {
      name: "excerpt",
      type: "textarea",
      required: true,
      maxLength: 360,
    },
    {
      name: "featuredImage",
      label: "Featured Image",
      type: "upload",
      relationTo: "media",
    },
    {
      name: "content",
      type: "richText",
      required: true,
      editor: cmsRichTextEditor,
    },
    {
      name: "tableOfContents",
      label: "Table of Contents Anchors",
      type: "array",
      maxRows: 30,
      admin: {
        description:
          "Ordered section anchors aligned with Section Anchor blocks inside the article content.",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "anchorId",
              label: "Anchor ID",
              type: "text",
              required: true,
              maxLength: 100,
              admin: { width: "40%" },
            },
            {
              name: "label",
              type: "text",
              required: true,
              maxLength: 140,
              admin: { width: "60%" },
            },
          ],
        },
      ],
    },
    {
      name: "tags",
      type: "array",
      maxRows: 12,
      fields: [
        {
          name: "tag",
          type: "text",
          required: true,
          maxLength: 50,
        },
      ],
    },
    {
      name: "relatedPosts",
      label: "Related Posts",
      type: "relationship",
      relationTo: "blog-posts",
      hasMany: true,
      maxDepth: 1,
    },
    {
      name: "category",
      type: "relationship",
      relationTo: "blog-categories",
      required: true,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "author",
      label: "CMS Author Account",
      type: "relationship",
      relationTo: "users",
      defaultValue: ({ user }) => user?.id,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "authorDisplayName",
      label: "Public Author Name",
      type: "text",
      maxLength: 100,
      admin: {
        position: "sidebar",
        description: "Editorial byline displayed publicly (e.g., Talentwave Editorial Team).",
      },
    },
    {
      name: "authorRole",
      label: "Public Author Role",
      type: "text",
      maxLength: 120,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "authorBio",
      label: "Public Author Biography",
      type: "textarea",
      maxLength: 500,
      admin: {
        position: "sidebar",
        description: "Optional concise author biography displayed on article pages.",
      },
    },
    {
      name: "authorImage",
      label: "Public Author Image",
      type: "upload",
      relationTo: "media",
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "authorProfileUrl",
      label: "Public Author Profile URL",
      type: "text",
      maxLength: 240,
      validate: (value: unknown) => {
        if (value === undefined || value === null || value === "") {
          return true;
        }
        return validateSafeHref(value);
      },
      admin: {
        position: "sidebar",
        description: "Optional HTTPS or internal profile URL for the author.",
      },
    },
    {
      name: "faqs",
      label: "Article FAQs",
      type: "array",
      maxRows: 20,
      admin: {
        description:
          "Optional FAQ entries rendered on the article page and emitted in FAQPage structured data.",
      },
      fields: [
        {
          name: "question",
          type: "text",
          required: true,
          maxLength: 220,
          validate: (value: unknown) => {
            if (typeof value !== "string" || value.trim().length === 0) {
              return "FAQ question is required.";
            }
            return true;
          },
        },
        {
          name: "answer",
          type: "textarea",
          required: true,
          maxLength: 1200,
          validate: (value: unknown) => {
            if (typeof value !== "string" || value.trim().length === 0) {
              return "FAQ answer is required.";
            }
            return true;
          },
        },
      ],
    },
    {
      name: "readingTime",
      label: "Reading Time (Minutes)",
      type: "number",
      min: 1,
      max: 120,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "featured",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
      },
    },
    createAeoField({
      includeContentType: true,
      contentTypeDefault: "editorial",
      contentTypeOptions: BLOG_AEO_CONTENT_TYPE_OPTIONS,
    }),
    ...createEditorialFields(),
    createSeoField(),
  ],
};
