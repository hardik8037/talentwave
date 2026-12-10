import {
  Forbidden,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
} from "payload";
import { hasPermission, type AuthUserLike } from "@/lib/auth/permissions";

/**
 * Sets a default relationship `depth` for unauthenticated public read operations
 * without affecting explicit `?depth=` queries, `overrideAccess: true` server calls,
 * or authenticated Payload Admin API requests.
 */
export function createPublicReadDefaultDepthHook(
  defaultDepth = 0
): CollectionBeforeOperationHook {
  return ({ args, operation, overrideAccess, req }) => {
    if (
      (operation === "read" || operation === "find" || operation === "findByID") &&
      !overrideAccess &&
      !req.user
    ) {
      const requestedDepth = (args as { depth?: unknown }).depth;
      if (
        requestedDepth === undefined ||
        requestedDepth === null ||
        requestedDepth === "" ||
        (typeof requestedDepth === "number" && Number.isNaN(requestedDepth))
      ) {
        return {
          ...args,
          depth: defaultDepth,
        };
      }
    }

    return args;
  };
}

export const EDITORIAL_STATUSES = [
  "draft",
  "in_review",
  "published",
  "archived",
] as const;

export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number];

/**
 * Enforces editorial workflow transitions, publishing/unpublishing/archiving permissions,
 * and synchronization between `editorialStatus` and Payload's `_status` (`draft` | `published`).
 */
export function createEditorialBeforeChangeHook(): CollectionBeforeChangeHook {
  return async ({ collection, data, originalDoc, operation, req }) => {
    if (operation === "update" && originalDoc?.id !== undefined) {
      let liveRowPublished =
        originalDoc.editorialStatus === "published" &&
        originalDoc._status !== "draft";

      if (!liveRowPublished && req.payload) {
        try {
          const liveDoc = (await req.payload.findByID({
            collection: collection.slug,
            id: originalDoc.id as string | number,
            draft: false,
            depth: 0,
            overrideAccess: true,
            req,
          })) as { editorialStatus?: unknown; _status?: unknown } | null | undefined;
          liveRowPublished =
            liveDoc?.editorialStatus === "published" &&
            liveDoc?._status !== "draft";
        } catch {
          // Keep originalDoc fallback if live lookup fails
        }
      }

      if (req.context && typeof req.context === "object") {
        (req.context as Record<string, unknown>)[
          `__livePublishedBefore_${collection.slug}_${String(originalDoc.id)}`
        ] = liveRowPublished;
      }
    }

    if (req.context?.skipWorkflowCheck === true) {
      return data;
    }

    const user = req.user as AuthUserLike | null | undefined;
    const prevStatus: EditorialStatus =
      (originalDoc?.editorialStatus as EditorialStatus | undefined) || "draft";

    const incomingStatus = data?.editorialStatus as EditorialStatus | undefined;
    const incomingPayloadStatus = data?._status as
      | "draft"
      | "published"
      | undefined;

    let targetStatus: EditorialStatus = prevStatus;

    if (operation === "create") {
      if (incomingStatus) {
        targetStatus = incomingStatus;
      } else if (incomingPayloadStatus === "published") {
        targetStatus = "published";
      } else {
        targetStatus = "draft";
      }
    } else {
      if (incomingStatus && incomingStatus !== prevStatus) {
        targetStatus = incomingStatus;
      } else if (incomingPayloadStatus === "published" && prevStatus !== "published") {
        targetStatus = "published";
      } else if (
        incomingPayloadStatus === "draft" &&
        prevStatus === "published" &&
        (!incomingStatus || incomingStatus === "published")
      ) {
        targetStatus = "draft";
      } else if (incomingStatus) {
        targetStatus = incomingStatus;
      }
    }

    // Enforce server-side publishing, unpublishing, and archiving permissions
    if (user) {
      if (targetStatus === "published" && prevStatus !== "published") {
        if (!hasPermission(user, "publishing", "publish")) {
          throw new Forbidden(req.t);
        }
      } else if (prevStatus === "published" && targetStatus === "published") {
        // Modifying already-published content without unpublishing requires publish permission
        if (!hasPermission(user, "publishing", "publish")) {
          throw new Forbidden(req.t);
        }
      } else if (
        prevStatus === "published" &&
        (targetStatus === "draft" || targetStatus === "in_review")
      ) {
        if (!hasPermission(user, "publishing", "unpublish")) {
          throw new Forbidden(req.t);
        }
      } else if (targetStatus === "archived" && prevStatus !== "archived") {
        if (!hasPermission(user, "publishing", "archive")) {
          throw new Forbidden(req.t);
        }
      }
    }

    const updatedData: Record<string, unknown> = {
      ...data,
      editorialStatus: targetStatus,
    };

    if (targetStatus === "published") {
      updatedData._status = "published";
      if (!originalDoc?.publishedAt && !data?.publishedAt) {
        updatedData.publishedAt = new Date().toISOString();
      } else if (originalDoc?.publishedAt && !data?.publishedAt) {
        updatedData.publishedAt = originalDoc.publishedAt;
      }
      if (prevStatus !== "published" || !originalDoc?.publishedBy) {
        if (user?.id) {
          updatedData.publishedBy = user.id;
        }
      } else {
        updatedData.publishedBy = originalDoc.publishedBy;
      }
    } else {
      updatedData._status = "draft";
      // Preserve prior publication metadata when unpublishing/archiving unless explicitly cleared
      if (originalDoc?.publishedAt && data?.publishedAt === undefined) {
        updatedData.publishedAt = originalDoc.publishedAt;
      }
      if (originalDoc?.publishedBy && data?.publishedBy === undefined) {
        updatedData.publishedBy = originalDoc.publishedBy;
      }
    }

    return updatedData;
  };
}
