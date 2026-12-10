import type { Field } from "payload";

/**
 * Reusable editorial workflow sidebar fields shared across Services, Blogs, and Pages.
 * Status transitions and publishing authority are enforced in server-side hooks and access checks.
 */
export function createEditorialFields(): Field[] {
  return [
    {
      name: "editorialStatus",
      label: "Editorial Status",
      type: "select",
      required: true,
      defaultValue: "draft",
      index: true,
      options: [
        { label: "Draft", value: "draft" },
        { label: "In Review", value: "in_review" },
        { label: "Published", value: "published" },
        { label: "Archived", value: "archived" },
      ],
      hooks: {
        beforeDuplicate: [() => "draft"],
      },
      admin: {
        position: "sidebar",
        description:
          "Draft/In Review can be set by editors. Publishing, unpublishing, and archiving require explicit publishing authorization.",
      },
    },
    {
      name: "publishedAt",
      label: "Published Date",
      type: "date",
      hooks: {
        beforeDuplicate: [() => null],
      },
      admin: {
        position: "sidebar",
        readOnly: true,
        date: {
          pickerAppearance: "dayAndTime",
        },
        description: "Automatically stamped when published.",
      },
    },
    {
      name: "publishedBy",
      label: "Published By",
      type: "relationship",
      relationTo: "users",
      hooks: {
        beforeDuplicate: [() => null],
      },
      admin: {
        position: "sidebar",
        readOnly: true,
        description: "Recorded automatically from the authorizing publisher.",
      },
    },
  ];
}
