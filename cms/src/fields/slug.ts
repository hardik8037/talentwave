import type { Field } from "payload";

export function formatSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Reusable kebab-case unique slug field with automatic generation from a source field on create.
 */
export function createSlugField(sourceField = "title"): Field {
  return {
    name: "slug",
    type: "text",
    required: true,
    unique: true,
    index: true,
    admin: {
      position: "sidebar",
      description:
        "URL-friendly unique identifier (auto-generated from title if left empty on creation).",
    },
    validate: (value: unknown) => {
      if (typeof value !== "string" || value.trim().length === 0) {
        return "Slug is required.";
      }
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
        return "Slug may contain only lowercase letters, numbers, and single hyphens.";
      }
      return true;
    },
    hooks: {
      beforeDuplicate: [
        ({ value }) => {
          const base = typeof value === "string" ? formatSlug(value) : "entry";
          const suffix = Date.now().toString(36).slice(-4);
          return `${base || "entry"}-copy-${suffix}`;
        },
      ],
      beforeValidate: [
        ({ data, operation, value }) => {
          if (typeof value === "string" && value.trim().length > 0) {
            return formatSlug(value);
          }
          if (operation === "create" && data && typeof data[sourceField] === "string") {
            return formatSlug(data[sourceField]);
          }
          return value;
        },
      ],
    },
  };
}
