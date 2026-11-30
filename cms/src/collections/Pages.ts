import type { CollectionConfig } from "payload";
import { buildEditorialCollectionAccess, hasPermission, type AuthUserLike } from "@/lib/auth/permissions";
import {
  createCollectionAuditAfterChangeHook,
  createCollectionAuditAfterDeleteHook,
} from "@/lib/audit/logger";
import { createEditorialBeforeChangeHook } from "@/lib/workflow/editorial";
import { createSlugField } from "@/fields/slug";
import { createEditorialFields } from "@/fields/editorial";
import { createSeoField } from "@/fields/seo";
import { cmsRichTextEditor } from "@/lib/lexical/editor";
import { PAGE_BLOCKS } from "@/fields/pageBlocks";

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
  },
  versions: {
    drafts: true,
  },
  access: buildEditorialCollectionAccess("pages"),
  hooks: {
    beforeChange: [createEditorialBeforeChangeHook()],
    afterChange: [createCollectionAuditAfterChangeHook("Page")],
    afterDelete: [createCollectionAuditAfterDeleteHook("Page")],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      maxLength: 140,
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
    ...createEditorialFields(),
    createSeoField(),
  ],
};
