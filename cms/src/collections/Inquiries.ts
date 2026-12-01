import crypto from "node:crypto";
import net from "node:net";
import type { CollectionConfig } from "payload";
import { APIError } from "payload";
import { z } from "zod";
import {
  hasPermission,
  isActiveUser,
  ownerOnlyFieldAccess,
  type AuthUserLike,
} from "@/lib/auth/permissions";
import {
  createCollectionAuditAfterDeleteHook,
  recordAuditLog,
} from "@/lib/audit/logger";
import { getEnv } from "@/lib/env";
import { validateSafeHref } from "@/lib/validation/urls";

const INQUIRY_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "closed",
  "spam",
] as const;

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_INQUIRIES = 5;

const SCRIPT_OR_NULL_PATTERN = /<script[\s>]|<\/script>|\0/i;

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please provide a valid email address.")
  .max(160, "Email must be 160 characters or fewer.");

const publicInquirySchema = z
  .object({
    name: z
      .string({ error: "Name is required." })
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(120, "Name must be 120 characters or fewer.")
      .refine((v) => !SCRIPT_OR_NULL_PATTERN.test(v), "Invalid characters in name."),
    email: z
      .string()
      .trim()
      .optional()
      .or(z.literal("")),
    phone: z
      .string()
      .trim()
      .max(40, "Phone must be 40 characters or fewer.")
      .optional()
      .or(z.literal("")),
    company: z
      .string()
      .trim()
      .max(120, "Company must be 120 characters or fewer.")
      .refine((v) => !SCRIPT_OR_NULL_PATTERN.test(v), "Invalid characters in company.")
      .optional()
      .or(z.literal("")),
    service: z
      .string()
      .trim()
      .max(120, "Service must be 120 characters or fewer.")
      .refine((v) => !SCRIPT_OR_NULL_PATTERN.test(v), "Invalid characters in service.")
      .optional()
      .or(z.literal("")),
    budget: z
      .string()
      .trim()
      .max(120, "Budget must be 120 characters or fewer.")
      .refine((v) => !SCRIPT_OR_NULL_PATTERN.test(v), "Invalid characters in budget.")
      .optional()
      .or(z.literal("")),
    subject: z
      .string()
      .trim()
      .max(160, "Subject must be 160 characters or fewer.")
      .refine((v) => v === "" || v.length >= 3, "Subject must be at least 3 characters.")
      .refine((v) => !SCRIPT_OR_NULL_PATTERN.test(v), "Invalid characters in subject.")
      .optional()
      .or(z.literal("")),
    message: z
      .string({ error: "Message is required." })
      .trim()
      .min(10, "Message must be at least 10 characters.")
      .max(5000, "Message must be 5000 characters or fewer.")
      .refine((v) => !SCRIPT_OR_NULL_PATTERN.test(v), "Invalid characters in message."),
    sourcePage: z
      .string()
      .trim()
      .max(240, "Source page must be 240 characters or fewer.")
      .refine((v) => validateSafeHref(v) === true, "Invalid source page URL.")
      .optional()
      .or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    const rawEmail = typeof data.email === "string" ? data.email.trim() : "";
    const rawPhone = typeof data.phone === "string" ? data.phone.trim() : "";

    if (!rawEmail && !rawPhone) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Either a valid email address or phone number is required.",
      });
    }

    if (rawEmail) {
      const checkedEmail = emailSchema.safeParse(rawEmail);
      if (!checkedEmail.success) {
        ctx.addIssue({
          code: "custom",
          path: ["email"],
          message: checkedEmail.error.issues[0]?.message || "Please provide a valid email address.",
        });
      }
    }

    if (rawPhone) {
      const cleanedPhone = rawPhone.replace(/[\s\-().]/g, "");
      if (
        cleanedPhone.length < 7 ||
        cleanedPhone.length > 16 ||
        !/^\+?[0-9]+$/.test(cleanedPhone)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: "Please provide a valid phone number (7 to 16 digits).",
        });
      }
    }
  });

function normalizeValidatedIp(candidate: string | undefined): string | null {
  if (!candidate) {
    return null;
  }
  const trimmed = candidate.trim().replace(/^\[|\]$/g, "");
  return net.isIP(trimmed) !== 0 ? trimmed : null;
}

/**
 * Extracts client IP from trusted proxy boundaries without trusting client-spoofed X-Forwarded-For prefixes
 * or unverified CF-Connecting-IP headers.
 */
export function extractClientIp(
  headers: Headers | undefined,
  proxyConfig?: { trustedProxyHops?: number; trustCloudflareHeaders?: boolean }
): string {
  if (!headers) {
    return "untrusted-client";
  }

  const env = proxyConfig ? null : getEnv();
  const hops = proxyConfig?.trustedProxyHops ?? env?.TRUSTED_PROXY_HOPS ?? 1;
  const trustCf = proxyConfig?.trustCloudflareHeaders ?? env?.TRUST_CLOUDFLARE_HEADERS ?? false;

  if (hops <= 0) {
    return "direct-peer";
  }

  if (trustCf) {
    const cfIp = normalizeValidatedIp(headers.get("cf-connecting-ip") ?? undefined);
    if (cfIp) {
      return cfIp;
    }
  }

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const validParts = forwarded
      .split(",")
      .map((part) => normalizeValidatedIp(part))
      .filter((ip): ip is string => Boolean(ip));

    if (validParts.length > 0) {
      // Take the rightmost N-hop trusted proxy boundary so forged leftmost client prefixes are ignored.
      const index = Math.max(0, validParts.length - hops);
      return validParts[index];
    }
  }

  if (hops === 1) {
    const realIp = normalizeValidatedIp(headers.get("x-real-ip") ?? undefined);
    if (realIp) {
      return realIp;
    }
  }

  return "untrusted-client";
}

function hashClientIp(ip: string): string {
  const secret = getEnv().PAYLOAD_SECRET;
  return crypto.createHmac("sha256", secret).update(ip).digest("hex");
}

export const Inquiries: CollectionConfig = {
  slug: "inquiries",
  labels: {
    singular: "Inquiry",
    plural: "Contact Inquiries",
  },
  admin: {
    group: "Operations",
    useAsTitle: "subject",
    defaultColumns: ["name", "phone", "email", "service", "subject", "status", "submittedAt"],
    description:
      "Public website lead submissions. Readable and manageable strictly by authorized team members.",
    hidden: ({ user }) => !hasPermission(user as AuthUserLike, "inquiries", "view"),
  },
  access: {
    read: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "inquiries", "view"),
    create: () => true,
    update: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "inquiries", "update"),
    delete: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, "inquiries", "delete"),
  },
  hooks: {
    beforeOperation: [
      async (hookArgs) => {
        if (hookArgs.operation !== "create") {
          return;
        }

        const rawData = hookArgs.args.data as Record<string, unknown> | undefined;
        if (!rawData) {
          throw new APIError("Inquiry payload is required.", 400, null, true);
        }

        // Honeypot spam trap checks common bot field names
        const honeypotValues = [rawData.website, rawData.honeypot, rawData._hp];
        if (
          honeypotValues.some(
            (val) => typeof val === "string" && val.trim().length > 0
          )
        ) {
          throw new APIError("Inquiry submission rejected.", 400, null, true);
        }

        const parsed = publicInquirySchema.safeParse(rawData);
        if (!parsed.success) {
          const message =
            parsed.error.issues[0]?.message || "Invalid inquiry submission.";
          throw new APIError(message, 400, null, true);
        }

        const normalizedEmail =
          typeof parsed.data.email === "string" && parsed.data.email.trim().length > 0
            ? parsed.data.email.trim().toLowerCase()
            : undefined;

        const resolvedSubject =
          parsed.data.subject && parsed.data.subject.trim().length > 0
            ? parsed.data.subject.trim()
            : parsed.data.service && parsed.data.service.trim().length > 0
              ? `${parsed.data.service.trim()} Inquiry — ${parsed.data.name}`.slice(0, 160)
              : `Project Inquiry — ${parsed.data.name}`.slice(0, 160);

        const sanitizedData: Record<string, unknown> = {
          ...rawData,
          name: parsed.data.name,
          email: normalizedEmail,
          phone: parsed.data.phone || undefined,
          company: parsed.data.company || undefined,
          service: parsed.data.service || undefined,
          budget: parsed.data.budget || undefined,
          subject: resolvedSubject,
          message: parsed.data.message,
          sourcePage: parsed.data.sourcePage || undefined,
        };
        hookArgs.args.data = sanitizedData as typeof hookArgs.args.data;

        const isAuthenticatedTeamMember = isActiveUser(
          hookArgs.req.user as AuthUserLike | null | undefined
        );

        if (!isAuthenticatedTeamMember) {
          const ip = extractClientIp(hookArgs.req.headers);
          const ipHash = hashClientIp(ip);
          hookArgs.req.context.inquirySourceIpHash = ipHash;

          const windowStart = new Date(
            Date.now() - RATE_LIMIT_WINDOW_MS
          ).toISOString();

          const recentCount = await hookArgs.req.payload.count({
            collection: "inquiries",
            where: {
              and: [
                { sourceIpHash: { equals: ipHash } },
                { submittedAt: { greater_than_equal: windowStart } },
              ],
            },
            overrideAccess: true,
            req: hookArgs.req,
          });

          if (recentCount.totalDocs >= RATE_LIMIT_MAX_INQUIRIES) {
            throw new APIError(
              "Too many inquiries submitted. Please try again later.",
              429,
              null,
              true
            );
          }
        }
      },
    ],
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== "create") {
          return data;
        }

        const nextData: Record<string, unknown> = {
          ...data,
          submittedAt: new Date().toISOString(),
        };

        if (typeof req.context.inquirySourceIpHash === "string") {
          nextData.sourceIpHash = req.context.inquirySourceIpHash;
        }

        const user = req.user as AuthUserLike | null | undefined;
        if (!isActiveUser(user)) {
          nextData.status = "new";
          delete nextData.internalNotes;
        } else if (!nextData.status) {
          nextData.status = "new";
        }

        return nextData;
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (operation === "create") {
          await recordAuditLog({
            req,
            action: "CREATE",
            resource: "inquiries",
            recordId: String(doc.id),
            actorEmail:
              typeof req.user?.email === "string"
                ? req.user.email
                : "system/public",
            summary: `Inquiry submitted (${doc.sourcePage || "direct"})`,
            changedFields: ["status", "sourcePage"],
          });
          return doc;
        }

        const prevStatus = previousDoc?.status;
        const currStatus = doc.status;
        const changedFields: string[] = [];
        if (prevStatus !== currStatus) {
          changedFields.push("status");
        }
        if (previousDoc?.internalNotes !== doc.internalNotes) {
          changedFields.push("internalNotes");
        }

        await recordAuditLog({
          req,
          action: "UPDATE",
          resource: "inquiries",
          recordId: String(doc.id),
          summary:
            prevStatus !== currStatus
              ? `Updated inquiry status (${prevStatus} -> ${currStatus})`
              : "Updated inquiry record",
          changedFields,
        });
        return doc;
      },
    ],
    afterDelete: [createCollectionAuditAfterDeleteHook("Inquiry")],
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "name",
          type: "text",
          required: true,
          maxLength: 120,
          admin: { width: "50%" },
        },
        {
          name: "email",
          type: "email",
          required: false,
          admin: { width: "50%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "phone",
          type: "text",
          maxLength: 40,
          admin: { width: "50%" },
        },
        {
          name: "company",
          type: "text",
          maxLength: 120,
          admin: { width: "50%" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "service",
          label: "Service Interested In",
          type: "text",
          maxLength: 120,
          admin: { width: "50%" },
        },
        {
          name: "budget",
          label: "Approximate Budget",
          type: "text",
          maxLength: 120,
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "subject",
      type: "text",
      required: true,
      maxLength: 160,
    },
    {
      name: "message",
      type: "textarea",
      required: true,
      maxLength: 5000,
    },
    {
      name: "sourcePage",
      label: "Source Page",
      type: "text",
      maxLength: 240,
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "submittedAt",
      label: "Submitted At",
      type: "date",
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: "sidebar",
        readOnly: true,
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      index: true,
      options: INQUIRY_STATUSES.map((value) => ({
        label: value.charAt(0).toUpperCase() + value.slice(1),
        value,
      })),
      access: {
        create: ({ req }) =>
          isActiveUser(req.user as AuthUserLike | null | undefined),
        update: ({ req }) =>
          hasPermission(
            req.user as AuthUserLike | null | undefined,
            "inquiries",
            "update"
          ),
      },
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "internalNotes",
      label: "Internal Team Notes",
      type: "textarea",
      maxLength: 4000,
      access: {
        read: ({ req }) =>
          hasPermission(
            req.user as AuthUserLike | null | undefined,
            "inquiries",
            "view"
          ),
        create: ({ req }) =>
          hasPermission(
            req.user as AuthUserLike | null | undefined,
            "inquiries",
            "update"
          ),
        update: ({ req }) =>
          hasPermission(
            req.user as AuthUserLike | null | undefined,
            "inquiries",
            "update"
          ),
      },
      admin: {
        description:
          "Private sales/qualification notes. Never exposed via public APIs.",
      },
    },
    {
      name: "sourceIpHash",
      type: "text",
      index: true,
      access: {
        read: ownerOnlyFieldAccess,
        create: () => false,
        update: () => false,
      },
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
  ],
};
