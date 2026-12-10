import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from "payload";

export type AuditActionType =
  | "LOGIN"
  | "LOGOUT"
  | "USER_CREATE"
  | "USER_UPDATE"
  | "USER_DEACTIVATE"
  | "PERMISSION_CHANGE"
  | "CREATE"
  | "UPDATE"
  | "PUBLISH"
  | "UNPUBLISH"
  | "ARCHIVE"
  | "DELETE"
  | "MEDIA_UPLOAD"
  | "SETTINGS_UPDATE"
  | "PUBLISH_WEBHOOK_DISPATCHED"
  | "PUBLISH_WEBHOOK_FAILED"
  | "PUBLISH_WEBHOOK_DISABLED"
  | "PUBLISH_WEBHOOK_UNCONFIGURED";

const SENSITIVE_FIELD_KEYS = new Set([
  "password",
  "confirm-password",
  "hash",
  "salt",
  "resetPasswordToken",
  "resetPasswordExpiration",
  "resetPasswordRequestedAt",
  "sessions",
  "loginAttempts",
  "lockUntil",
  "token",
  "secret",
  "apiKey",
  "sourceIpHash",
  "pat",
  "authorization",
  "githubDeployPat",
  "webhookSecret",
  "privateKey",
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Computes changed top-level field names while stripping sensitive authentication fields.
 */
export function computeSafeChangedFields(
  previousDoc: Record<string, unknown> | undefined,
  currentDoc: Record<string, unknown> | undefined
): string[] {
  if (!currentDoc) {
    return [];
  }

  const keys = new Set<string>([
    ...Object.keys(previousDoc || {}),
    ...Object.keys(currentDoc),
  ]);

  const changed: string[] = [];
  for (const key of keys) {
    if (SENSITIVE_FIELD_KEYS.has(key) || key === "updatedAt" || key === "createdAt") {
      continue;
    }
    const prevVal = previousDoc?.[key];
    const currVal = currentDoc[key];
    if (JSON.stringify(prevVal) !== JSON.stringify(currVal)) {
      changed.push(key);
    }
  }
  return changed;
}

export interface RecordAuditEntryArgs {
  req: PayloadRequest;
  action: AuditActionType;
  resource: string;
  recordId?: string | null;
  summary: string;
  changedFields?: string[];
  metadata?: Record<string, unknown> | null;
  actorId?: string | null;
  actorEmail?: string | null;
}

function sanitizeAuditMetadataValue(value: unknown, depth = 0): unknown {
  if (depth > 4) {
    return "[Truncated]";
  }
  if (
    value === null ||
    value === undefined ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 50).map((item) => sanitizeAuditMetadataValue(item, depth + 1));
  }
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (
        SENSITIVE_FIELD_KEYS.has(k) ||
        /(secret|token|password|pat|authorization|apikey|privatekey)/i.test(k)
      ) {
        continue;
      }
      out[k] = sanitizeAuditMetadataValue(v, depth + 1);
    }
    return out;
  }
  return String(value);
}

/**
 * Persists an immutable audit log entry inside the active request transaction.
 */
export async function recordAuditLog({
  req,
  action,
  resource,
  recordId,
  summary,
  changedFields = [],
  metadata = null,
  actorId,
  actorEmail,
}: RecordAuditEntryArgs): Promise<void> {
  if (req.context?.skipAudit === true) {
    return;
  }

  const safeFields = changedFields.filter((f) => !SENSITIVE_FIELD_KEYS.has(f));
  const safeMetadata =
    metadata && isPlainObject(metadata)
      ? (sanitizeAuditMetadataValue(metadata) as Record<string, unknown>)
      : null;
  const resolvedActorId = actorId ?? req.user?.id ?? null;
  const resolvedActorEmail =
    actorEmail ??
    (typeof req.user?.email === "string" ? req.user.email : null) ??
    (resolvedActorId ? null : "system/public");

  await req.payload.create({
    collection: "audit-logs",
    data: {
      actor: resolvedActorId || undefined,
      actorEmail: resolvedActorEmail || "system",
      action,
      resource,
      recordId: recordId || "",
      summary: summary.slice(0, 500),
      changedFields: safeFields,
      metadata: safeMetadata,
      timestamp: new Date().toISOString(),
    },
    overrideAccess: true,
    req,
  });
}

function resolveEditorialAuditAction(
  operation: "create" | "update",
  previousDoc: Record<string, unknown> | undefined,
  doc: Record<string, unknown>,
  defaultCreateAction: AuditActionType
): AuditActionType {
  const prevStatus = previousDoc?.editorialStatus;
  const currStatus = doc.editorialStatus;

  if (operation === "create") {
    if (currStatus === "published") {
      return "PUBLISH";
    }
    return defaultCreateAction;
  }

  if (prevStatus !== "published" && currStatus === "published") {
    return "PUBLISH";
  }
  if (prevStatus === "published" && (currStatus === "draft" || currStatus === "in_review")) {
    return "UNPUBLISH";
  }
  if (prevStatus !== "archived" && currStatus === "archived") {
    return "ARCHIVE";
  }

  return "UPDATE";
}

export function createCollectionAuditAfterChangeHook(
  resourceLabel: string,
  createAction: AuditActionType = "CREATE"
): CollectionAfterChangeHook {
  return async ({ collection, doc, previousDoc, operation, req }) => {
    if (collection.slug === "audit-logs") {
      return doc;
    }

    const docObj = isPlainObject(doc) ? doc : {};
    const prevObj = isPlainObject(previousDoc) ? previousDoc : undefined;
    const action = resolveEditorialAuditAction(
      operation,
      prevObj,
      docObj,
      createAction
    );
    const changedFields =
      operation === "create"
        ? Object.keys(docObj).filter(
            (k) => !SENSITIVE_FIELD_KEYS.has(k) && k !== "createdAt" && k !== "updatedAt"
          )
        : computeSafeChangedFields(prevObj, docObj);

    const titleOrSlug =
      (typeof docObj.title === "string" && docObj.title) ||
      (typeof docObj.name === "string" && docObj.name) ||
      (typeof docObj.filename === "string" && docObj.filename) ||
      (typeof docObj.slug === "string" && docObj.slug) ||
      String(docObj.id || "");

    await recordAuditLog({
      req,
      action,
      resource: collection.slug,
      recordId: String(docObj.id || ""),
      summary: `${action} on ${resourceLabel}${titleOrSlug ? ` (${titleOrSlug})` : ""}`,
      changedFields,
    });

    return doc;
  };
}

export function createCollectionAuditAfterDeleteHook(
  resourceLabel: string
): CollectionAfterDeleteHook {
  return async ({ collection, doc, id, req }) => {
    if (collection.slug === "audit-logs") {
      return doc;
    }

    const docObj = isPlainObject(doc) ? doc : {};
    const label =
      (typeof docObj.title === "string" && docObj.title) ||
      (typeof docObj.name === "string" && docObj.name) ||
      (typeof docObj.filename === "string" && docObj.filename) ||
      String(id);

    await recordAuditLog({
      req,
      action: "DELETE",
      resource: collection.slug,
      recordId: String(id),
      summary: `Deleted ${resourceLabel} (${label})`,
      changedFields: [],
    });

    return doc;
  };
}

export function createGlobalAuditAfterChangeHook(
  resourceLabel: string,
  action: AuditActionType = "SETTINGS_UPDATE"
): GlobalAfterChangeHook {
  return async ({ global, doc, previousDoc, req }) => {
    const docObj = isPlainObject(doc) ? doc : {};
    const prevObj = isPlainObject(previousDoc) ? previousDoc : undefined;
    const changedFields = computeSafeChangedFields(prevObj, docObj);

    await recordAuditLog({
      req,
      action,
      resource: global.slug,
      recordId: global.slug,
      summary: `Updated ${resourceLabel}`,
      changedFields,
    });

    return doc;
  };
}
