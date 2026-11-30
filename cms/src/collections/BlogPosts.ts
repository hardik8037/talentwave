import type { CollectionConfig } from "payload";
import { buildEditorialCollectionAccess, hasPermission, type AuthUserLike } from "@/lib/auth/permissions";
import {
  createCollectionAuditAfterChangeHook,
  createCollectionAuditAfterDeleteHook,
} from "@/lib/audit/logger";
import { createEditorialBeforeChangeHook } from "@/lib/workflow/editorial";
import { createLegacyIdField } from "@/fields/legacy";
import { createSlugField } from "@/fields/slug";
import { createEditorialFields } from "@/fields/editorial";
import { createSeoField } from "@/fields/seo";
import { cmsRichTextEditor } from "@/lib/lexical/editor";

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
  },
  versions: {
    drafts: true,
  },
  access: buildEditorialCollectionAccess("blogs"),
  hooks: {
    beforeChange: [createEditorialBeforeChangeHook()],
    afterChange: [createCollectionAuditAfterChangeHook("Blog Post")],
    afterDelete: [createCollectionAuditAfterDeleteHook("Blog Post")],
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
    ...createEditorialFields(),
    createSeoField(),
  ],
};
