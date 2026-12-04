import type { CollectionAfterChangeHook, GlobalAfterChangeHook } from "payload";
import { hasPermission, type AuthUserLike } from "@/lib/auth/permissions";
import { getEnv, type CmsEnv } from "@/lib/env";

export type FetchLike = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>;

export type GitHubPublishEventType = "cms_publish" | "portfolio_publish";

export interface PublishDispatchResult {
  dispatched: boolean;
  reason: "dispatched" | "disabled" | "unconfigured" | "failed";
  statusCode?: number;
  eventType?: GitHubPublishEventType;
}

const VALID_GITHUB_REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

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
}): boolean {
  const { doc, previousDoc, context } = params;
  if (context?.skipPublishDispatch === true || context?.skipAudit === true) {
    return false;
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
 * Safely triggers a GitHub Actions `repository_dispatch` (`cms_publish` or `portfolio_publish`) when explicitly enabled.
 * Disabled by default until `GITHUB_DEPLOY_DISPATCH_ENABLED="true"` and credentials are set.
 */
export async function dispatchGitHubPublishEvent(options: {
  resource: string;
  slug?: string;
  action: "publish" | "update" | "unpublish";
  eventType?: GitHubPublishEventType;
  fetchFn?: FetchLike;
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
  if (!env.GITHUB_DEPLOY_DISPATCH_ENABLED) {
    return { dispatched: false, reason: "disabled", eventType };
  }

  const repo = env.GITHUB_DEPLOY_REPO.trim();
  const token = env.GITHUB_DEPLOY_PAT.trim();
  if (!VALID_GITHUB_REPO_PATTERN.test(repo) || !token) {
    return { dispatched: false, reason: "unconfigured", eventType };
  }

  const fetchFn = options.fetchFn ?? fetch;
  try {
    const response = await fetchFn(
      `https://api.github.com/repos/${repo}/dispatches`,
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
            triggeredAt: new Date().toISOString(),
          },
        }),
      }
    );

    if (!response.ok) {
      return {
        dispatched: false,
        reason: "failed",
        statusCode: response.status,
        eventType,
      };
    }

    return {
      dispatched: true,
      reason: "dispatched",
      statusCode: response.status,
      eventType,
    };
  } catch {
    return { dispatched: false, reason: "failed", eventType };
  }
}

/**
 * Creates a non-blocking Payload `afterChange` hook that dispatches a publish event
 * strictly for live-published changes when auto-publishing is enabled.
 */
export function createPublishDispatchAfterChangeHook(
  resourceName: string,
  eventType?: GitHubPublishEventType
): CollectionAfterChangeHook {
  const resolvedEventType = resolvePublishDispatchEventType(
    resourceName,
    eventType
  );
  return async ({ doc, previousDoc, req }) => {
    if (
      !shouldDispatchPublishEvent({
        doc: doc as { editorialStatus?: unknown; _status?: unknown },
        previousDoc: previousDoc as { editorialStatus?: unknown; _status?: unknown } | undefined,
        context: req.context as Record<string, unknown> | undefined,
      })
    ) {
      return doc;
    }

    const isNowPublished =
      (doc as { editorialStatus?: unknown; _status?: unknown })?.editorialStatus ===
        "published" &&
      (doc as { _status?: unknown })?._status !== "draft";

    const action = isNowPublished
      ? previousDoc
        ? "update"
        : "publish"
      : "unpublish";

    await dispatchGitHubPublishEvent({
      resource: resourceName,
      slug:
        typeof (doc as { slug?: unknown })?.slug === "string"
          ? ((doc as { slug?: string }).slug ?? undefined)
          : undefined,
      action,
      eventType: resolvedEventType,
    }).catch(() => undefined);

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
 * Creates a non-blocking Payload `GlobalAfterChangeHook` for globals like WebsiteSettings.
 * Respects RBAC publish permission and remains disabled unless GITHUB_DEPLOY_DISPATCH_ENABLED="true".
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

    await dispatchGitHubPublishEvent({
      resource: globalResourceName,
      action: "update",
    }).catch(() => undefined);

    return doc;
  };
}
