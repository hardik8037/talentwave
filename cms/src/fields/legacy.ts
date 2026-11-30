import type { Field } from "payload";

/**
 * Reusable unique indexed identifier linking migrated documents back to their legacy Prisma `cuid`.
 */
export function createLegacyIdField(): Field {
  return {
    name: "legacyId",
    label: "Legacy Source ID",
    type: "text",
    unique: true,
    index: true,
    admin: {
      position: "sidebar",
      readOnly: true,
      description:
        "Original identifier from the legacy Prisma database for idempotent data migration.",
    },
  };
}
