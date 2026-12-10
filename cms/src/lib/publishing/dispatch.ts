import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from "payload";
import { recordAuditLog, type AuditActionType } from "@/lib/audit/logger";
import { hasPermission, type AuthUserLike } from "@/lib/auth/permissions";
import { getEnv, type CmsEnv } from "@/lib/env";

export type FetchLike = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>;

export type GitHubPublishEventType = "cms_publish" | "portfolio_publish";
export type PublishDispatchAction = "publish" | "update" | "unpublish" | "delete";
export type PublishWebhookOutcome =
  | "dispatched"
  | "disabled"
  | "unconfigured"
  | "failed";

export interface PublishDispatchResult {
  dispatched: boolean;
  reason: PublishWebhookOutcome;
  statusCode?: number;
  eventType: GitHubPublishEventType;
  targetRepo?: string;
  errorMessage?: string;
}

const VALID_GITHUB_REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const RETRYABLE_HTTP_STATUSES = new Set([429, 500, 502, 503, 504]);
const DEFAULT_MAX_ATTEMPTS = 3;
const DEFAULT_RETRY_DELAY_MS = 250;
const DEFAULT_DEDUPE_WINDOW_MS = 1500;

const inFlightDispatches = new Map<string, Promise<PublishDispatchResult>>();
const recentDispatches = new Map<
  string,
  { timestamp: number; result: PublishDispatchResult }
>();

function sleep(ms: number): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function clearDispatchDedupeCacheForTests(): void {
  inFlightDispatches.clear();
  recentDispatches.clear();
}

/**
 * Resolves the isolated GitHub `repository_dispatch` event type for a CMS resource.
 * Portfolio resources always route to `portfolio_publish` and never trigger main-site `cms_publish`.
 */
export function resolvePublishDispatchEventType(
  resource: string,
  explicitEventType?: GitHubPublishEventType
): GitHubPublishEventType {
  if (resource === "portfolio-projects") {
    return "portfolio_publish";
  }
  return explicitEventType ?? "cms_publish";
}

/**
 * Determines whether a document change represents a live-visible publish or unpublish
 * state transition that requires rebuilding the static site. Draft-only saves never trigger.
 */
export function shouldDispatchPublishEvent(params: {
  doc?: { editorialStatus?: unknown; _status?: unknown } | null;
  previousDoc?: { editorialStatus?: unknown; _status?: unknown } | null;
  context?: Record<string, unknown>;
  alwaysLive?: boolean;
}): boolean {
  const { doc, previousDoc, context, alwaysLive } = params;
  if (context?.skipPublishDispatch === true || context?.skipAudit === true) {
    return false;
  }

  if (alwaysLive) {
    return true;
  }

  const isNowPublished =
    doc?.editorialStatus === "published" && doc?._status !== "draft";
  const wasPublished =
    previousDoc?.editorialStatus === "published" &&
    previousDoc?._status !== "draft";

  // Trigger only when published content changes or when published content is unpublished/archived
  return isNowPublished || wasPublished;
}

/**
 * Determines whether deleting a document requires rebuilding the static site.
 * Only deleting a previously live-published document triggers a delete rebuild; draft deletions never trigger.
 */
export function shouldDispatchDeletePublishEvent(params: {
  doc?: { editorialStatus?: unknown; _status?: unknown } | null;
  context?: Record<string, unknown>;
  alwaysLive?: boolean;
}): boolean {
  const { doc, context, alwaysLive } = params;
  if (context?.skipPublishDispatch === true || context?.skipAudit === true) {
    return false;
  }

  if (alwaysLive) {
    return Boolean(doc);
  }

  return doc?.editorialStatus === "published" && doc?._status !== "draft";
}

/**
 * Maps a publish webhook outcome to a concrete immutable `AuditLogs` action.
 */
export function resolveWebhookAuditAction(
  outcome: PublishWebhookOutcome
): AuditActionType {
  switch (outcome) {
    case "dispatched":
      return "PUBLISH_WEBHOOK_DISPATCHED";
    case "failed":
      return "PUBLISH_WEBHOOK_FAILED";
    case "unconfigured":
      return "PUBLISH_WEBHOOK_UNCONFIGURED";
    case "disabled":
    default:
      return "PUBLISH_WEBHOOK_DISABLED";
  }
}

/**
 * Safely triggers a GitHub Actions `repository_dispatch` (`cms_publish` or `portfolio_publish`) when explicitly enabled.
 * Coalesces duplicate rapid triggers for the same record/action and retries transient HTTP 429/5xx/network failures.
 * Disabled by default until `GITHUB_DEPLOY_DISPATCH_ENABLED="true"` and credentials are set.
 */
export async function dispatchGitHubPublishEvent(options: {
  resource: string;
  recordId?: string | null;
  slug?: string;
  action: PublishDispatchAction;
  eventType?: GitHubPublishEventType;
  fetchFn?: FetchLike;
  maxAttempts?: number;
  retryDelayMs?: number;
  dedupeWindowMs?: number;
  env?: Pick<
    CmsEnv,
    | "GITHUB_DEPLOY_DISPATCH_ENABLED"
    | "GITHUB_DEPLOY_REPO"
    | "GITHUB_DEPLOY_PAT"
  >;
}): Promise<PublishDispatchResult> {
  const eventType = resolvePublishDispatchEventType(
    options.resource,
    options.eventType
  );
  const env = options.env ?? getEnv();
  const repo = env.GITHUB_DEPLOY_REPO.trim();
  const sanitizedRepo = VALID_GITHUB_REPO_PATTERN.test(repo) ? repo : undefined;

  if (!env.GITHUB_DEPLOY_DISPATCH_ENABLED) {
    return {
      dispatched: false,
      reason: "disabled",
      eventType,
      targetRepo: sanitizedRepo,
    };
  }

  const token = env.GITHUB_DEPLOY_PAT.trim();
  if (!sanitizedRepo || !token) {
    return {
      dispatched: false,
      reason: "unconfigured",
      eventType,
      targetRepo: sanitizedRepo,
      errorMessage: !sanitizedRepo
        ? "GITHUB_DEPLOY_REPO is missing or invalid."
        : "GITHUB_DEPLOY_PAT is missing.",
    };
  }

  const dedupeWindowMs = Math.max(
    0,
    options.dedupeWindowMs ?? DEFAULT_DEDUPE_WINDOW_MS
  );
  const dedupeKey = [
    sanitizedRepo,
    eventType,
    options.resource,
    options.recordId ?? "",
    options.slug ?? "",
    options.action,
  ].join(":");

  const existingInFlight = inFlightDispatches.get(dedupeKey);
  if (existingInFlight) {
    return existingInFlight;
  }

  if (dedupeWindowMs > 0) {
    const cached = recentDispatches.get(dedupeKey);
    if (cached && Date.now() - cached.timestamp < dedupeWindowMs) {
      return cached.result;
    }
  }

  const fetchFn = options.fetchFn ?? fetch;
  const maxAttempts = Math.max(1, Math.min(5, options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS));
  const baseRetryDelayMs = Math.max(0, options.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS);

  const runPromise = (async (): Promise<PublishDispatchResult> => {
    let lastResult: PublishDispatchResult = {
      dispatched: false,
      reason: "failed",
      eventType,
      targetRepo: sanitizedRepo,
      errorMessage: "GitHub dispatch failed before attempt completed.",
    };

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await fetchFn(
          `https://api.github.com/repos/${sanitizedRepo}/dispatches`,
          {
            method: "POST",
            headers: {
              Accept: "application/vnd.github+json",
              Authorization: `Bearer ${token}`,
              "User-Agent": "talentwave-cms-publisher",
              "X-GitHub-Api-Version": "2022-11-28",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              event_type: eventType,
              client_payload: {
                resource: options.resource,
                slug: options.slug ?? null,
                action: options.action,
                attempt,
                triggeredAt: new Date().toISOString(),
              },
            }),
            signal: AbortSignal.timeout(5000),
          }
        );

        if (response.ok) {
          lastResult = {
            dispatched: true,
            reason: "dispatched",
            statusCode: response.status,
            eventType,
            targetRepo: sanitizedRepo,
          };
          if (dedupeWindowMs > 0) {
            recentDispatches.set(dedupeKey, {
              timestamp: Date.now(),
              result: lastResult,
            });
          }
          return lastResult;
        }

        lastResult = {
          dispatched: false,
          reason: "failed",
          statusCode: response.status,
          eventType,
          targetRepo: sanitizedRepo,
          errorMessage: `GitHub repository_dispatch responded with HTTP ${response.status}.`,
        };

        if (!RETRYABLE_HTTP_STATUSES.has(response.status) || attempt >= maxAttempts) {
          return lastResult;
        }
      } catch (err) {
        lastResult = {
          dispatched: false,
          reason: "failed",
          eventType,
          targetRepo: sanitizedRepo,
          errorMessage:
            err instanceof Error
              ? err.message.slice(0, 200)
              : "Network request failed while dispatching GitHub webhook.",
        };

        if (attempt >= maxAttempts) {
          return lastResult;
        }
      }

      await sleep(baseRetryDelayMs * attempt);
    }

    return lastResult;
  })();

  inFlightDispatches.set(dedupeKey, runPromise);
  try {
    return await runPromise;
  } finally {
    inFlightDispatches.delete(dedupeKey);
  }
}

/**
 * Dispatches a publish webhook and persists a structured immutable AuditLog entry
 * recording outcome (`dispatched`, `failed`, `disabled`, `unconfigured`), HTTP status,
 * target `event_type` (`cms_publish` / `portfolio_publish`), and triggering resource.
 */
export async function executePublishDispatchWithAudit(options: {
  req: PayloadRequest;
  resource: string;
  recordId?: string | null;
  slug?: string;
  action: PublishDispatchAction;
  eventType?: GitHubPublishEventType;
  fetchFn?: FetchLike;
  maxAttempts?: number;
  retryDelayMs?: number;
  dedupeWindowMs?: number;
  env?: Pick<
    CmsEnv,
    | "GITHUB_DEPLOY_DISPATCH_ENABLED"
    | "GITHUB_DEPLOY_REPO"
    | "GITHUB_DEPLOY_PAT"
  >;
}): Promise<PublishDispatchResult> {
  const result = await dispatchGitHubPublishEvent({
    resource: options.resource,
    recordId: options.recordId,
    slug: options.slug,
    action: options.action,
    eventType: options.eventType,
    fetchFn: options.fetchFn,
    maxAttempts: options.maxAttempts,
    retryDelayMs: options.retryDelayMs,
    dedupeWindowMs: options.dedupeWindowMs,
    env: options.env,
  });

  const slugSuffix = options.slug ? `/${options.slug}` : "";
  const statusSuffix =
    typeof result.statusCode === "number" ? ` [HTTP ${result.statusCode}]` : "";
  const summary = `Webhook ${result.reason} (${result.eventType}) on ${options.action} of ${options.resource}${slugSuffix}${statusSuffix}`;

  await recordAuditLog({
    req: options.req,
    action: resolveWebhookAuditAction(result.reason),
    resource: options.resource,
    recordId: options.recordId ?? options.resource,
    summary,
    changedFields: [],
    metadata: {
      category: "publish_webhook",
      eventType: result.eventType,
      outcome: result.reason,
      dispatched: result.dispatched,
      httpStatus: result.statusCode ?? null,
      triggerAction: options.action,
      resource: options.resource,
      slug: options.slug ?? null,
      targetRepo: result.targetRepo ?? null,
      errorMessage: result.errorMessage ?? null,
    },
  });

  return result;
}

/**
 * Safely retries a failed `PUBLISH_WEBHOOK_FAILED` audit entry for authorized publishers.
 */
export async function retryFailedPublishDispatch(options: {
  req: PayloadRequest;
  auditLogId: string;
  fetchFn?: FetchLike;
  maxAttempts?: number;
  retryDelayMs?: number;
  env?: Pick<
    CmsEnv,
    | "GITHUB_DEPLOY_DISPATCH_ENABLED"
    | "GITHUB_DEPLOY_REPO"
    | "GITHUB_DEPLOY_PAT"
  >;
}): Promise<PublishDispatchResult> {
  const user = options.req.user as AuthUserLike | null | undefined;
  if (!hasPermission(user, "publishing", "publish")) {
    throw new Error("Insufficient permission to retry publish webhook dispatch.");
  }

  const auditEntry = await options.req.payload.findByID({
    collection: "audit-logs",
    id: options.auditLogId,
    depth: 0,
    overrideAccess: true,
  });

  if (!auditEntry || auditEntry.action !== "PUBLISH_WEBHOOK_FAILED") {
    throw new Error("Only failed publish webhook audit entries can be retried.");
  }

  const metadata = (auditEntry.metadata ?? {}) as {
    resource?: unknown;
    slug?: unknown;
    triggerAction?: unknown;
    eventType?: unknown;
  };
  const resource =
    typeof metadata.resource === "string" && metadata.resource
      ? metadata.resource
      : String(auditEntry.resource);
  const triggerAction =
    metadata.triggerAction === "publish" ||
    metadata.triggerAction === "update" ||
    metadata.triggerAction === "unpublish" ||
    metadata.triggerAction === "delete"
      ? metadata.triggerAction
      : "update";
  const eventType =
    metadata.eventType === "cms_publish" || metadata.eventType === "portfolio_publish"
      ? metadata.eventType
      : undefined;

  return executePublishDispatchWithAudit({
    req: options.req,
    resource,
    recordId: auditEntry.recordId ? String(auditEntry.recordId) : undefined,
    slug: typeof metadata.slug === "string" ? metadata.slug : undefined,
    action: triggerAction,
    eventType,
    fetchFn: options.fetchFn,
    maxAttempts: options.maxAttempts,
    retryDelayMs: options.retryDelayMs,
    dedupeWindowMs: 0,
    env: options.env,
  });
}

/**
 * Creates a non-blocking Payload `afterChange` hook that dispatches a publish event
 * strictly for live-published changes (ignoring draft-version saves over published docs)
 * and records structured webhook outcome audit logs.
 */
export function createPublishDispatchAfterChangeHook(
  resourceName: string,
  eventType?: GitHubPublishEventType,
  options?: { alwaysLive?: boolean }
): CollectionAfterChangeHook {
  const resolvedEventType = resolvePublishDispatchEventType(
    resourceName,
    eventType
  );
  const alwaysLive = Boolean(options?.alwaysLive);
  return async ({ collection, doc, previousDoc, req }) => {
    const docRecord = doc as {
      id?: unknown;
      slug?: unknown;
      editorialStatus?: unknown;
      _status?: unknown;
    };
    const contextObj = req.context as Record<string, unknown> | undefined;
    const liveBeforeKey =
      docRecord?.id !== undefined
        ? `__livePublishedBefore_${collection.slug}_${String(docRecord.id)}`
        : "";
    const effectivePreviousDoc =
      liveBeforeKey && contextObj?.[liveBeforeKey] === true
        ? { editorialStatus: "published", _status: "published" }
        : (previousDoc as { editorialStatus?: unknown; _status?: unknown } | undefined);

    if (
      !shouldDispatchPublishEvent({
        doc: doc as { editorialStatus?: unknown; _status?: unknown },
        previousDoc: effectivePreviousDoc,
        context: contextObj,
        alwaysLive,
      })
    ) {
      return doc;
    }

    const isNowPublished = alwaysLive
      ? true
      : docRecord?.editorialStatus === "published" &&
        docRecord?._status !== "draft";

    // When versions.drafts is enabled and an editor saves a draft revision over an
    // already-published document (?draft=true / local draft: true), Payload leaves the live
    // published row intact. Verify the live row before treating it as an unpublish.
    if (!alwaysLive && !isNowPublished && docRecord?.id !== undefined) {
      try {
        const liveRow = (await req.payload.findByID({
          collection: collection.slug,
          id: docRecord.id as string | number,
          draft: false,
          depth: 0,
          overrideAccess: true,
          req,
        })) as { editorialStatus?: unknown; _status?: unknown } | null | undefined;
        if (
          liveRow?.editorialStatus === "published" &&
          liveRow?._status === "published"
        ) {
          return doc;
        }
      } catch {
        // Proceed with unpublish dispatch if live row lookup fails
      }
    }

    const action: PublishDispatchAction = isNowPublished
      ? previousDoc
        ? "update"
        : "publish"
      : "unpublish";

    await executePublishDispatchWithAudit({
      req,
      resource: resourceName,
      recordId: docRecord?.id !== undefined ? String(docRecord.id) : resourceName,
      slug: typeof docRecord?.slug === "string" ? docRecord.slug : undefined,
      action,
      eventType: resolvedEventType,
    });

    return doc;
  };
}

/**
 * Creates a Payload `afterDelete` hook that dispatches a `delete` rebuild webhook
 * only when the deleted record was live-published, recording structured webhook audit logs.
 */
export function createPublishDispatchAfterDeleteHook(
  resourceName: string,
  eventType?: GitHubPublishEventType,
  options?: { alwaysLive?: boolean }
): CollectionAfterDeleteHook {
  const resolvedEventType = resolvePublishDispatchEventType(
    resourceName,
    eventType
  );
  const alwaysLive = Boolean(options?.alwaysLive);
  return async ({ doc, id, req }) => {
    if (
      !shouldDispatchDeletePublishEvent({
        doc: doc as { editorialStatus?: unknown; _status?: unknown } | undefined,
        context: req.context as Record<string, unknown> | undefined,
        alwaysLive,
      })
    ) {
      return doc;
    }

    const docRecord = doc as { slug?: unknown } | undefined;
    await executePublishDispatchWithAudit({
      req,
      resource: resourceName,
      recordId: String(id),
      slug: typeof docRecord?.slug === "string" ? docRecord.slug : undefined,
      action: "delete",
      eventType: resolvedEventType,
    });

    return doc;
  };
}

/**
 * Checks whether a global settings mutation should trigger a static rebuild dispatch.
 * Preserves publish RBAC: users without `publishing.publish` never trigger a rebuild.
 */
export function shouldDispatchGlobalPublishEvent(params: {
  user?: AuthUserLike | null;
  context?: Record<string, unknown>;
}): boolean {
  const { user, context } = params;
  if (context?.skipPublishDispatch === true || context?.skipAudit === true) {
    return false;
  }
  if (user && !hasPermission(user, "publishing", "publish")) {
    return false;
  }
  return true;
}

/**
 * Creates a Payload `GlobalAfterChangeHook` for globals like WebsiteSettings.
 * Respects RBAC publish permission, remains disabled unless GITHUB_DEPLOY_DISPATCH_ENABLED="true",
 * and records structured webhook audit logs.
 */
export function createGlobalPublishDispatchAfterChangeHook(
  globalResourceName: string
): GlobalAfterChangeHook {
  return async ({ doc, req }) => {
    if (
      !shouldDispatchGlobalPublishEvent({
        user: req.user as AuthUserLike | null | undefined,
        context: req.context as Record<string, unknown> | undefined,
      })
    ) {
      return doc;
    }

    await executePublishDispatchWithAudit({
      req,
      resource: globalResourceName,
      recordId: globalResourceName,
      action: "update",
      eventType: resolvePublishDispatchEventType(globalResourceName),
    });

    return doc;
  };
}
