import type { CollectionConfig } from "payload";
import { hasPermission, type AuthUserLike } from "@/lib/auth/permissions";
import {
  createCollectionAuditAfterChangeHook,
  createCollectionAuditAfterDeleteHook,
} from "@/lib/audit/logger";
import {
  createPublishDispatchAfterChangeHook,
  createPublishDispatchAfterDeleteHook,
} from "@/lib/publishing/dispatch";
import { createLegacyIdField } from "@/fields/legacy";
import { createSlugField } from "@/fields/slug";
import { createSeoField } from "@/fields/seo";

export const BlogCategories: CollectionConfig = {
  slug: "blog-categories",
  labels: {
    singular: "Blog Category",
    plural: "Blog Categories",
  },
  admin: {
    group: "Content & Assets",
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "sortOrder", "updatedAt"],
    hidden: ({ user }) => !hasPermission(user as AuthUserLike, "categories", "view"),
  },
  access: {
    read: ({ req }) => {
      const user = req.user as AuthUserLike | null | undefined;
      if (!user) {
        return true;
      }
      return (
        hasPermission(user, "categories", "view") ||
        hasPermission(user, "blogs", "view")
      );
    },
    create: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "categories", "create"),
    update: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "categories", "edit"),
    delete: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "categories", "delete"),
  },
  hooks: {
    afterChange: [
      createCollectionAuditAfterChangeHook("Blog Category"),
      createPublishDispatchAfterChangeHook("blog-categories", "cms_publish", {
        alwaysLive: true,
      }),
    ],
    afterDelete: [
      createCollectionAuditAfterDeleteHook("Blog Category"),
      createPublishDispatchAfterDeleteHook("blog-categories", "cms_publish", {
        alwaysLive: true,
      }),
    ],
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      maxLength: 80,
    },
    createSlugField("name"),
    createLegacyIdField(),
    {
      name: "description",
      type: "textarea",
      maxLength: 320,
    },
    {
      name: "sortOrder",
      type: "number",
      defaultValue: 0,
      admin: {
        position: "sidebar",
      },
    },
    createSeoField(),
  ],
};
