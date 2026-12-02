import type { Field } from "payload";
import { seoEditFieldAccess, seoReadFieldAccess } from "@/lib/auth/permissions";

function validateOptionalHttpUrl(value: unknown): true | string {
  if (value === undefined || value === null || value === "") {
    return true;
  }
  if (typeof value !== "string") {
    return "Canonical URL must be a string.";
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "Canonical URL must use http:// or https://.";
    }
    return true;
  } catch {
    return "Please enter a valid URL (e.g. https://talentwavedigital.com/example).";
  }
}

/**
 * Reusable SEO & Open Graph field group enforcing granular `seo.view` and `seo.edit` permissions.
 */
export function createSeoField(): Field {
  return {
    name: "seo",
    label: "SEO & Open Graph Metadata",
    type: "group",
    access: {
      read: seoReadFieldAccess,
      create: seoEditFieldAccess,
      update: seoEditFieldAccess,
    },
    admin: {
      description:
        "Search engine and social sharing metadata. Editing requires explicit SEO permissions.",
    },
    fields: [
      {
        name: "seoTitle",
        label: "SEO Title",
        type: "text",
        maxLength: 100,
        admin: {
          description: "Recommended 50-60 characters (max 100).",
        },
      },
      {
        name: "metaDescription",
        label: "Meta Description",
        type: "textarea",
        maxLength: 250,
        admin: {
          description: "Recommended 120-160 characters for search snippets (max 250).",
        },
      },
      {
        name: "canonicalUrl",
        label: "Canonical URL",
        type: "text",
        validate: validateOptionalHttpUrl,
        admin: {
          description: "Optional canonical URL override (https://...).",
        },
      },
      {
        name: "seoKeywords",
        label: "SEO Keywords",
        type: "array",
        maxRows: 25,
        fields: [
          {
            name: "keyword",
            type: "text",
            required: true,
            maxLength: 80,
          },
        ],
      },
      {
        type: "row",
        fields: [
          {
            name: "ogTitle",
            label: "Open Graph Title",
            type: "text",
            maxLength: 90,
            admin: { width: "50%" },
          },
          {
            name: "ogImage",
            label: "Open Graph Image",
            type: "upload",
            relationTo: "media",
            admin: { width: "50%" },
          },
        ],
      },
      {
        name: "ogDescription",
        label: "Open Graph Description",
        type: "textarea",
        maxLength: 200,
      },
      {
        type: "row",
        fields: [
          {
            name: "twitterTitle",
            label: "Twitter / X Title",
            type: "text",
            maxLength: 90,
            admin: {
              width: "50%",
              description: "Optional override; falls back to Open Graph / SEO Title.",
            },
          },
          {
            name: "twitterDescription",
            label: "Twitter / X Description",
            type: "textarea",
            maxLength: 200,
            admin: {
              width: "50%",
              description: "Optional override; falls back to Open Graph / Meta Description.",
            },
          },
        ],
      },
      {
        name: "robots",
        label: "Robots & Indexing Controls",
        type: "group",
        fields: [
          {
            type: "row",
            fields: [
              {
                name: "noIndex",
                label: "No Index (noindex)",
                type: "checkbox",
                defaultValue: false,
                admin: {
                  width: "50%",
                  description: "Prevent search engines from indexing this entry.",
                },
              },
              {
                name: "noFollow",
                label: "No Follow (nofollow)",
                type: "checkbox",
                defaultValue: false,
                admin: {
                  width: "50%",
                  description: "Instruct crawlers not to follow outbound links.",
                },
              },
            ],
          },
        ],
      },
    ],
  };
}
