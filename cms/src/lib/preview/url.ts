import type { GeneratePreviewURL, LivePreviewConfig } from "payload";
import {
  hasPermission,
  isActiveUser,
  type AuthUserLike,
} from "@/lib/auth/permissions";
import { getEnv } from "@/lib/env";
import {
  createPreviewToken,
  PREVIEW_TOKEN_TTL_SECONDS,
  type PreviewCollection,
} from "./token";

const COLLECTION_PERMISSION = {
  pages: "pages",
  services: "services",
  "blog-posts": "blogs",
} as const;

/**
 * Reuse Live Preview iframe URLs for 4 minutes (within the 5-minute HMAC token TTL)
 * so repeated form-state / save evaluations keep the same iframe `src` without reloading.
 */
export const LIVE_PREVIEW_URL_REUSE_WINDOW_MS =
  (PREVIEW_TOKEN_TTL_SECONDS - 60) * 1000;

export const LIVE_PREVIEW_BREAKPOINTS: NonNullable<
  LivePreviewConfig["breakpoints"]
> = [
  { label: "Mobile", name: "mobile", width: 375, height: 812 },
  { label: "Tablet", name: "tablet", width: 768, height: 1024 },
  { label: "Desktop", name: "desktop", width: 1440, height: 900 },
];

interface CachedLivePreviewEntry {
  url: string;
  reuseUntilMs: number;
}

const LIVE_PREVIEW_CACHE_MAX = 500;

const globalForPreviewCache = globalThis as typeof globalThis & {
  __twLivePreviewUrlCache?: Map<string, CachedLivePreviewEntry>;
};

function getLivePreviewUrlCache(): Map<string, CachedLivePreviewEntry> {
  if (!globalForPreviewCache.__twLivePreviewUrlCache) {
    globalForPreviewCache.__twLivePreviewUrlCache = new Map();
  }
  return globalForPreviewCache.__twLivePreviewUrlCache;
}

function pruneExpiredCacheEntries(
  cache: Map<string, CachedLivePreviewEntry>,
  nowMs: number,
): void {
  for (const [key, entry] of cache.entries()) {
    if (nowMs >= entry.reuseUntilMs) {
      cache.delete(key);
    }
  }
  if (cache.size >= LIVE_PREVIEW_CACHE_MAX) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) {
      cache.delete(oldestKey);
    }
  }
}

export function clearLivePreviewUrlCache(): void {
  getLivePreviewUrlCache().clear();
}

export function createPreviewURL(
  collection: PreviewCollection,
): GeneratePreviewURL {
  return (doc, options) => {
    const user = options.req.user as AuthUserLike | null | undefined;
    const documentId = doc.id;

    if (
      !user ||
      documentId === undefined ||
      documentId === null ||
      !isActiveUser(user) ||
      !hasPermission(user, COLLECTION_PERMISSION[collection], "view")
    ) {
      return null;
    }

    const token = createPreviewToken({
      userId: user.id,
      collection,
      documentId: String(documentId),
    });

    const previewURL = new URL("/preview", getEnv().NEXT_PUBLIC_CMS_URL);
    previewURL.searchParams.set("token", token);

    return previewURL.toString();
  };
}

export type LivePreviewURLGenerator = Extract<
  NonNullable<LivePreviewConfig["url"]>,
  (...args: never[]) => unknown
>;

export function createLivePreviewURL(
  collection: PreviewCollection,
): LivePreviewURLGenerator {
  return ({ data, req }) => {
    const user = req.user as
      | (AuthUserLike & { _sid?: unknown })
      | null
      | undefined;
    const documentId = data?.id;

    if (
      !user ||
      documentId === undefined ||
      documentId === null ||
      !isActiveUser(user) ||
      !hasPermission(user, COLLECTION_PERMISSION[collection], "view")
    ) {
      return "";
    }

    const docId = String(documentId);
    const sid =
      typeof user._sid === "string" && user._sid.length > 0
        ? user._sid
        : "session";
    const cmsOrigin = new URL(getEnv().NEXT_PUBLIC_CMS_URL).origin;
    const cacheKey = `${cmsOrigin}:${String(user.id)}:${sid}:${collection}:${docId}`;
    const cache = getLivePreviewUrlCache();
    const nowMs = Date.now();

    const existing = cache.get(cacheKey);
    if (existing && nowMs < existing.reuseUntilMs) {
      return existing.url;
    }

    pruneExpiredCacheEntries(cache, nowMs);

    const token = createPreviewToken({
      userId: user.id,
      collection,
      documentId: docId,
    });

    const liveURL = new URL("/preview", cmsOrigin);
    liveURL.searchParams.set("token", token);
    liveURL.searchParams.set("live", "1");

    const serialized = liveURL.toString();
    cache.set(cacheKey, {
      url: serialized,
      reuseUntilMs: nowMs + LIVE_PREVIEW_URL_REUSE_WINDOW_MS,
    });

    return serialized;
  };
}
