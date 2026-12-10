import type { CollectionConfig } from "payload";
import { hasPermission, type AuthUserLike } from "@/lib/auth/permissions";

export const AuditLogs: CollectionConfig = {
  slug: "audit-logs",
  labels: {
    singular: "Audit Log",
    plural: "Audit Logs",
  },
  admin: {
    group: "Administration",
    useAsTitle: "summary",
    defaultColumns: ["timestamp", "action", "resource", "actorEmail", "summary"],
    description:
      "Immutable security, authentication, publishing, and configuration audit trail.",
    hidden: ({ user }) => !hasPermission(user as AuthUserLike, "auditLogs", "view"),
  },
  access: {
    read: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "auditLogs", "view"),
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: "timestamp",
      type: "date",
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        readOnly: true,
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
    {
      name: "action",
      type: "select",
      required: true,
      index: true,
      options: [
        { label: "Login", value: "LOGIN" },
        { label: "Logout", value: "LOGOUT" },
        { label: "User Created", value: "USER_CREATE" },
        { label: "User Updated", value: "USER_UPDATE" },
        { label: "User Deactivated", value: "USER_DEACTIVATE" },
        { label: "Permission Changed", value: "PERMISSION_CHANGE" },
        { label: "Created", value: "CREATE" },
        { label: "Updated", value: "UPDATE" },
        { label: "Published", value: "PUBLISH" },
        { label: "Unpublished", value: "UNPUBLISH" },
        { label: "Archived", value: "ARCHIVE" },
        { label: "Deleted", value: "DELETE" },
        { label: "Media Uploaded", value: "MEDIA_UPLOAD" },
        { label: "Settings Updated", value: "SETTINGS_UPDATE" },
        { label: "Webhook Dispatched", value: "PUBLISH_WEBHOOK_DISPATCHED" },
        { label: "Webhook Failed", value: "PUBLISH_WEBHOOK_FAILED" },
        { label: "Webhook Disabled", value: "PUBLISH_WEBHOOK_DISABLED" },
        { label: "Webhook Unconfigured", value: "PUBLISH_WEBHOOK_UNCONFIGURED" },
      ],
      admin: { readOnly: true },
    },
    {
      name: "resource",
      type: "text",
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: "recordId",
      type: "text",
      index: true,
      admin: { readOnly: true },
    },
    {
      name: "actor",
      type: "relationship",
      relationTo: "users",
      admin: { readOnly: true },
    },
    {
      name: "actorEmail",
      type: "text",
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: "summary",
      type: "text",
      required: true,
      admin: { readOnly: true },
    },
    {
      name: "changedFields",
      type: "json",
      defaultValue: [],
      admin: {
        readOnly: true,
        description: "Names of modified non-sensitive fields.",
      },
    },
    {
      name: "metadata",
      type: "json",
      admin: {
        readOnly: true,
        description:
          "Structured non-sensitive event metadata (e.g., publish webhook outcome, event type, HTTP status code, resource slug).",
      },
    },
  ],
};
