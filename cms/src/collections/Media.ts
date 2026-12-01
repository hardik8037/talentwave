import crypto from "node:crypto";
import fs from "node:fs/promises";
import type { CollectionConfig } from "payload";
import {
  hasAnyMediaConsumerPermission,
  hasPermission,
  isActiveUser,
  type AuthUserLike,
} from "@/lib/auth/permissions";
import {
  createCollectionAuditAfterChangeHook,
  createCollectionAuditAfterDeleteHook,
} from "@/lib/audit/logger";
import {
  ALLOWED_MEDIA_MIME_TYPES,
  validateMediaUploadBuffer,
} from "@/lib/media/validateUpload";

export const Media: CollectionConfig = {
  slug: "media",
  labels: {
    singular: "Media Asset",
    plural: "Media Library",
  },
  admin: {
    group: "Content & Assets",
    useAsTitle: "filename",
    defaultColumns: ["filename", "altText", "mimeType", "filesize", "updatedAt"],
    description:
      "Validated images (JPEG, PNG, WebP, AVIF, GIF) and PDFs up to 5 MB. SVG uploads are blocked.",
    hidden: ({ user }) => !hasPermission(user as AuthUserLike, "media", "view"),
  },
  access: {
    read: ({ req }) => {
      const user = req.user as AuthUserLike | null | undefined;
      if (!user) {
        return true;
      }
      return hasAnyMediaConsumerPermission(user);
    },
    create: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "media", "upload"),
    update: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "media", "edit"),
    delete: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "media", "delete"),
  },
  upload: {
    staticDir: "media-uploads",
    mimeTypes: [...ALLOWED_MEDIA_MIME_TYPES],
    allowRestrictedFileTypes: false,
    adminThumbnail: "thumbnail",
    imageSizes: [
      {
        name: "thumbnail",
        width: 400,
        height: 300,
        position: "centre",
      },
      {
        name: "card",
        width: 800,
        height: 500,
        position: "centre",
      },
      {
        name: "hero",
        width: 1600,
        height: 900,
        withoutEnlargement: true,
      },
    ],
  },
  hooks: {
    beforeValidate: [
      async ({ data, req }) => {
        if (!req.file) {
          return data;
        }

        const buffer =
          req.file.data && req.file.data.length > 0
            ? req.file.data
            : req.file.tempFilePath
              ? await fs.readFile(req.file.tempFilePath)
              : Buffer.alloc(0);

        const validated = await validateMediaUploadBuffer({
          buffer,
          filename: req.file.name || (typeof data?.filename === "string" ? data.filename : ""),
          declaredMimeType: req.file.mimetype,
        });

        req.file.mimetype = validated.detectedMimeType;
        req.context.mediaSha256 = crypto
          .createHash("sha256")
          .update(buffer)
          .digest("hex");

        return data;
      },
    ],
    beforeChange: [
      async ({ data, operation, req }) => {
        const nextData: Record<string, unknown> = { ...data };
        if (operation === "create" && req.user?.id) {
          nextData.uploadedBy = req.user.id;
        }
        if (typeof req.context.mediaSha256 === "string") {
          nextData.sha256 = req.context.mediaSha256;
        }
        if (nextData.isDecorative === true && typeof nextData.altText !== "string") {
          nextData.altText = "";
        }
        return nextData;
      },
    ],
    afterChange: [createCollectionAuditAfterChangeHook("Media Asset", "MEDIA_UPLOAD")],
    afterDelete: [createCollectionAuditAfterDeleteHook("Media Asset")],
  },
  fields: [
    {
      name: "isDecorative",
      label: "Decorative Image (Allow Empty Alt)",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description:
          "Enable ONLY for purely decorative visuals so screen readers ignore them.",
      },
    },
    {
      name: "altText",
      label: "Alt Text",
      type: "text",
      maxLength: 220,
      validate: (
        value: unknown,
        { siblingData }: { siblingData?: Record<string, unknown> }
      ) => {
        if (siblingData?.isDecorative === true) {
          return true;
        }
        if (typeof value !== "string" || value.trim().length < 3) {
          return "Meaningful Alt Text (minimum 3 characters) is required unless marked decorative.";
        }
        return true;
      },
      admin: {
        description:
          "Concise accessible description for screen readers and SEO (required unless marked decorative).",
      },
    },
    {
      name: "caption",
      type: "text",
      maxLength: 260,
    },
    {
      name: "sourcePath",
      label: "Legacy Source Path",
      type: "text",
      index: true,
      maxLength: 320,
      admin: {
        position: "sidebar",
        readOnly: true,
        description:
          "Original website asset path for idempotent source-path + SHA-256 media migration.",
      },
    },
    {
      name: "sha256",
      label: "SHA-256 Checksum",
      type: "text",
      index: true,
      maxLength: 64,
      admin: {
        position: "sidebar",
        readOnly: true,
        description: "Cryptographic digest computed automatically on upload.",
      },
    },
    {
      name: "uploadedBy",
      type: "relationship",
      relationTo: "users",
      admin: {
        position: "sidebar",
        readOnly: true,
      },
      access: {
        read: ({ req }) =>
          isActiveUser(req.user as AuthUserLike | null | undefined),
        create: () => false,
        update: () => false,
      },
    },
  ],
};
