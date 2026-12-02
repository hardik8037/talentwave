import type { GlobalConfig } from "payload";
import {
  hasPermission,
  seoEditFieldAccess,
  seoReadFieldAccess,
  type AuthUserLike,
} from "@/lib/auth/permissions";
import { createGlobalAuditAfterChangeHook } from "@/lib/audit/logger";
import { createGlobalPublishDispatchAfterChangeHook } from "@/lib/publishing/dispatch";
import { validateSafeHref } from "@/lib/validation/urls";

function validateOptionalHttpUrl(value: unknown): true | string {
  if (value === undefined || value === null || value === "") {
    return true;
  }
  if (typeof value !== "string") {
    return "URL must be a string.";
  }
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return true;
    }
    return "URL must start with https:// or http://.";
  } catch {
    return "Enter a valid URL starting with https:// or http://.";
  }
}

export const WebsiteSettings: GlobalConfig = {
  slug: "website-settings",
  label: "Website Settings",
  admin: {
    group: "Administration",
    description:
      "Brand identity, contact details, legal navigation, and default SEO configuration.",
    hidden: ({ user }) =>
      !hasPermission(user as AuthUserLike, "websiteSettings", "view"),
  },
  access: {
    read: ({ req }) => {
      const user = req.user as AuthUserLike | null | undefined;
      if (!user) {
        return true;
      }
      return hasPermission(user, "websiteSettings", "view");
    },
    update: ({ req }) =>
      hasPermission(
        req.user as AuthUserLike | null | undefined,
        "websiteSettings",
        "edit"
      ),
  },
  hooks: {
    afterChange: [
      createGlobalAuditAfterChangeHook("Website Settings", "SETTINGS_UPDATE"),
      createGlobalPublishDispatchAfterChangeHook("website-settings"),
    ],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Brand & Contact",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "websiteName",
                  label: "Website Name",
                  type: "text",
                  required: true,
                  defaultValue: "Talentwave Digital",
                  maxLength: 120,
                  admin: { width: "60%" },
                },
                {
                  name: "shortName",
                  label: "Short Brand Name",
                  type: "text",
                  maxLength: 60,
                  admin: { width: "40%" },
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "tagline",
                  type: "text",
                  maxLength: 160,
                  admin: { width: "60%" },
                },
                {
                  name: "siteUrl",
                  label: "Primary Website URL",
                  type: "text",
                  validate: validateOptionalHttpUrl,
                  admin: { width: "40%" },
                },
              ],
            },
            {
              name: "siteDescription",
              label: "Brand Summary / Description",
              type: "textarea",
              maxLength: 400,
            },
            {
              type: "row",
              fields: [
                {
                  name: "logo",
                  type: "upload",
                  relationTo: "media",
                  admin: { width: "50%" },
                },
                {
                  name: "favicon",
                  type: "upload",
                  relationTo: "media",
                  admin: { width: "50%" },
                },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "contactEmail",
                  label: "Contact Email",
                  type: "email",
                  admin: { width: "34%" },
                },
                {
                  name: "phoneNumber",
                  label: "Formatted Phone Number",
                  type: "text",
                  maxLength: 40,
                  admin: { width: "33%" },
                },
                {
                  name: "rawPhoneNumber",
                  label: "Dialable Phone Number",
                  type: "text",
                  maxLength: 30,
                  admin: { width: "33%" },
                },
              ],
            },
            {
              name: "address",
              type: "textarea",
              maxLength: 300,
            },
            {
              type: "row",
              fields: [
                {
                  name: "mapsUrl",
                  label: "Google Maps URL",
                  type: "text",
                  validate: validateOptionalHttpUrl,
                  admin: { width: "50%" },
                },
                {
                  name: "consultationUrl",
                  label: "Consultation CTA URL",
                  type: "text",
                  validate: validateSafeHref,
                  admin: { width: "50%" },
                },
              ],
            },
            {
              name: "availabilityBadge",
              label: "Availability Badge Text",
              type: "text",
              maxLength: 100,
              admin: {
                description:
                  "Short badge text used in header/contact availability indicators.",
              },
            },
            {
              name: "availability",
              label: "Agency Availability Status",
              type: "group",
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "isAcceptingClients",
                      label: "Accepting New Clients",
                      type: "checkbox",
                      defaultValue: true,
                      admin: { width: "25%" },
                    },
                    {
                      name: "intakeNotice",
                      label: "Intake Notice",
                      type: "text",
                      maxLength: 120,
                      admin: { width: "35%" },
                    },
                    {
                      name: "statusText",
                      label: "Full Status Text",
                      type: "text",
                      maxLength: 160,
                      admin: { width: "40%" },
                    },
                  ],
                },
              ],
            },
            {
              name: "studio",
              label: "Studio Operations & Location",
              type: "group",
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "city",
                      type: "text",
                      maxLength: 100,
                      admin: { width: "40%" },
                    },
                    {
                      name: "timezone",
                      type: "text",
                      maxLength: 60,
                      admin: { width: "35%" },
                    },
                    {
                      name: "timezoneLabel",
                      label: "Timezone Label",
                      type: "text",
                      maxLength: 20,
                      admin: { width: "25%" },
                    },
                  ],
                },
                {
                  name: "location",
                  label: "Studio Address / Location",
                  type: "textarea",
                  maxLength: 300,
                },
              ],
            },
            {
              name: "socialLinks",
              label: "Social Links",
              type: "array",
              maxRows: 10,
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "platform",
                      type: "select",
                      required: true,
                      options: [
                        { label: "LinkedIn", value: "linkedin" },
                        { label: "X / Twitter", value: "x" },
                        { label: "GitHub", value: "github" },
                        { label: "Instagram", value: "instagram" },
                        { label: "YouTube", value: "youtube" },
                        { label: "Facebook", value: "facebook" },
                      ],
                      admin: { width: "28%" },
                    },
                    {
                      name: "url",
                      type: "text",
                      required: true,
                      validate: validateOptionalHttpUrl,
                      admin: { width: "54%" },
                    },
                    {
                      name: "isVerified",
                      label: "Verified",
                      type: "checkbox",
                      defaultValue: true,
                      admin: { width: "18%" },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Default SEO",
          fields: [
            {
              name: "defaultSeoTitle",
              label: "Default SEO Title",
              type: "text",
              maxLength: 100,
              access: {
                read: seoReadFieldAccess,
                update: seoEditFieldAccess,
              },
            },
            {
              name: "defaultSeoDescription",
              label: "Default SEO Description",
              type: "textarea",
              maxLength: 250,
              access: {
                read: seoReadFieldAccess,
                update: seoEditFieldAccess,
              },
            },
            {
              name: "defaultOgImage",
              label: "Default Open Graph Image",
              type: "upload",
              relationTo: "media",
              access: {
                read: seoReadFieldAccess,
                update: seoEditFieldAccess,
              },
            },
          ],
        },
        {
          label: "Footer & Legal",
          fields: [
            {
              name: "footerText",
              label: "Footer Copyright / Legal Notice",
              type: "textarea",
              maxLength: 500,
            },
            {
              name: "legalLinks",
              label: "Legal Links",
              type: "array",
              maxRows: 8,
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "label",
                      type: "text",
                      required: true,
                      maxLength: 60,
                      admin: { width: "40%" },
                    },
                    {
                      name: "href",
                      type: "text",
                      required: true,
                      validate: validateSafeHref,
                      admin: { width: "60%" },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
