import { z } from "zod";
import {
  CmsClientError,
  getCmsConfig,
  type CmsRuntimeConfig,
} from "./config";
import {
  cmsBlogCategorySchema,
  cmsBlogPostSchema,
  cmsMediaSchema,
  cmsPageSchema,
  cmsServiceSchema,
  cmsWebsiteSettingsSchema,
  createCmsPaginatedResponseSchema,
  type CmsBlogCategory,
  type CmsBlogPost,
  type CmsMedia,
  type CmsPage,
  type CmsService,
  type CmsWebsiteSettings,
} from "./schemas";

export type FetchLike = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>;

export interface CmsClientOptions {
  config?: CmsRuntimeConfig;
  fetchFn?: FetchLike;
  depth?: number;
}

const servicesListResponseSchema = createCmsPaginatedResponseSchema(cmsServiceSchema);
const pagesListResponseSchema = createCmsPaginatedResponseSchema(cmsPageSchema);
const blogPostsListResponseSchema = createCmsPaginatedResponseSchema(cmsBlogPostSchema);
const blogCategoriesListResponseSchema =
  createCmsPaginatedResponseSchema(cmsBlogCategorySchema);
const mediaListResponseSchema = createCmsPaginatedResponseSchema(cmsMediaSchema);

function isExplicitlyPublished(doc: {
  editorialStatus?: string | null;
  _status?: string | null;
}): boolean {
  if (doc.editorialStatus !== undefined && doc.editorialStatus !== "published") {
    return false;
  }
  if (doc._status !== undefined && doc._status !== "published") {
    return false;
  }
  return true;
}

function buildQueryUrl(
  baseUrl: string,
  resourcePath: string,
  params: Record<string, string | number | boolean | undefined>
): string {
  const url = new URL(`${baseUrl}/${resourcePath.replace(/^\/+/, "")}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function appendSelectParams(
  params: Record<string, string | number | boolean | undefined>,
  selectFields: readonly string[]
): void {
  for (const fieldPath of selectFields) {
    params[`select[${fieldPath}]`] = true;
  }
}

async function fetchValidatedJson<T>(
  url: string,
  schema: z.ZodType<T>,
  config: CmsRuntimeConfig,
  fetchFn: FetchLike
): Promise<T> {
  let response: Response;
  try {
    response = await fetchFn(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "force-cache",
      signal: AbortSignal.timeout(config.requestTimeoutMs),
    });
  } catch (err) {
    throw new CmsClientError(
      `Failed to fetch CMS resource (${err instanceof Error ? err.message : "network error"}).`,
      "NETWORK_ERROR"
    );
  }

  if (!response.ok) {
    throw new CmsClientError(
      `CMS API returned HTTP ${response.status} for public resource request.`,
      "HTTP_ERROR",
      response.status
    );
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new CmsClientError(
      "CMS API returned invalid JSON response.",
      "VALIDATION_ERROR"
    );
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    const issueSummary = parsed.error.issues
      .slice(0, 3)
      .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
      .join("; ");
    throw new CmsClientError(
      `CMS API response failed Zod schema validation (${issueSummary}).`,
      "VALIDATION_ERROR"
    );
  }

  return parsed.data;
}

/**
 * Fetches all published Services ordered by `sortOrder` using depth=0 to avoid nested payload bloat.
 */
export async function fetchPublishedServices(
  options: CmsClientOptions = {}
): Promise<CmsService[]> {
  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const params: Record<string, string | number | boolean | undefined> = {
    "where[editorialStatus][equals]": "published",
    "where[_status][equals]": "published",
    sort: "sortOrder",
    limit: 50,
    depth: 0,
  };

  const url = buildQueryUrl(config.apiBaseUrl, "services", params);
  const res = await fetchValidatedJson(
    url,
    servicesListResponseSchema,
    config,
    fetchFn
  );

  return res.docs.filter(isExplicitlyPublished);
}

/**
 * Fetches lightweight published Service navigation items using Payload field projection (`select`).
 */
export async function fetchPublishedServiceNavItems(
  options: CmsClientOptions = {}
): Promise<
  Array<
    Pick<
      CmsService,
      | "id"
      | "title"
      | "shortTitle"
      | "slug"
      | "category"
      | "categoryNumber"
      | "serviceNumber"
      | "shortDescription"
      | "sortOrder"
    >
  >
> {
  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const params: Record<string, string | number | boolean | undefined> = {
    "where[editorialStatus][equals]": "published",
    "where[_status][equals]": "published",
    sort: "sortOrder",
    limit: 50,
    depth: 0,
  };
  appendSelectParams(params, [
    "title",
    "shortTitle",
    "slug",
    "category",
    "categoryNumber",
    "serviceNumber",
    "shortDescription",
    "sortOrder",
    "editorialStatus",
    "_status",
  ]);

  const url = buildQueryUrl(config.apiBaseUrl, "services", params);
  const res = await fetchValidatedJson(
    url,
    servicesListResponseSchema,
    config,
    fetchFn
  );

  return res.docs.filter(isExplicitlyPublished);
}

/**
 * Fetches a single published Service by slug using depth=1 with scoped relation lookup.
 */
export async function fetchPublishedServiceBySlug(
  slug: string,
  options: CmsClientOptions = {}
): Promise<CmsService | null> {
  const trimmedSlug = slug.trim();
  if (!trimmedSlug) {
    return null;
  }

  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const params: Record<string, string | number | boolean | undefined> = {
    "where[slug][equals]": trimmedSlug,
    "where[editorialStatus][equals]": "published",
    "where[_status][equals]": "published",
    limit: 1,
    depth: 1,
  };

  const url = buildQueryUrl(config.apiBaseUrl, "services", params);
  const res = await fetchValidatedJson(
    url,
    servicesListResponseSchema,
    config,
    fetchFn
  );

  const doc = res.docs.find(isExplicitlyPublished) ?? null;
  return doc;
}

/**
 * Fetches all published BlogPosts ordered newest-first (`-publishedAt`).
 */
export async function fetchPublishedBlogPosts(
  options: CmsClientOptions = {}
): Promise<CmsBlogPost[]> {
  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const params: Record<string, string | number | boolean | undefined> = {
    "where[editorialStatus][equals]": "published",
    "where[_status][equals]": "published",
    sort: "-publishedAt",
    limit: 50,
    depth: 1,
  };

  const url = buildQueryUrl(config.apiBaseUrl, "blog-posts", params);
  const res = await fetchValidatedJson(
    url,
    blogPostsListResponseSchema,
    config,
    fetchFn
  );

  return res.docs.filter(isExplicitlyPublished);
}

/**
 * Fetches a single published BlogPost by slug (`depth=1`), enforcing published-only filter.
 */
export async function fetchPublishedBlogPostBySlug(
  slug: string,
  options: CmsClientOptions = {}
): Promise<CmsBlogPost | null> {
  const trimmedSlug = slug.trim();
  if (!trimmedSlug) {
    return null;
  }

  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const params: Record<string, string | number | boolean | undefined> = {
    "where[slug][equals]": trimmedSlug,
    "where[editorialStatus][equals]": "published",
    "where[_status][equals]": "published",
    limit: 1,
    depth: 1,
  };

  const url = buildQueryUrl(config.apiBaseUrl, "blog-posts", params);
  const res = await fetchValidatedJson(
    url,
    blogPostsListResponseSchema,
    config,
    fetchFn
  );

  const doc = res.docs.find(isExplicitlyPublished) ?? null;
  return doc;
}

/**
 * Fetches all BlogCategories ordered by `sortOrder`.
 */
export async function fetchBlogCategories(
  options: CmsClientOptions = {}
): Promise<CmsBlogCategory[]> {
  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const url = buildQueryUrl(config.apiBaseUrl, "blog-categories", {
    sort: "sortOrder",
    limit: 50,
    depth: 0,
  });

  const res = await fetchValidatedJson(
    url,
    blogCategoriesListResponseSchema,
    config,
    fetchFn
  );
  return res.docs;
}

/**
 * Fetches the WebsiteSettings global with resolved logo/favicon media (`depth=1`).
 */
export async function fetchWebsiteSettings(
  options: CmsClientOptions = {}
): Promise<CmsWebsiteSettings> {
  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const url = buildQueryUrl(config.apiBaseUrl, "globals/website-settings", {
    depth: 1,
  });

  return fetchValidatedJson(
    url,
    cmsWebsiteSettingsSchema,
    config,
    fetchFn
  );
}

/**
 * Fetches all published Website Pages (`depth=0`) for static export and sitemap generation.
 */
export async function fetchPublishedPages(
  options: CmsClientOptions = {}
): Promise<CmsPage[]> {
  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const params: Record<string, string | number | boolean | undefined> = {
    "where[editorialStatus][equals]": "published",
    "where[_status][equals]": "published",
    limit: 100,
    depth: options.depth ?? 0,
  };

  const url = buildQueryUrl(config.apiBaseUrl, "pages", params);
  const res = await fetchValidatedJson(
    url,
    pagesListResponseSchema,
    config,
    fetchFn
  );

  return res.docs.filter(isExplicitlyPublished);
}

/**
 * Fetches a single published Website Page by slug (`depth=0`).
 */
export async function fetchPublishedPageBySlug(
  slug: string,
  options: CmsClientOptions = {}
): Promise<CmsPage | null> {
  const trimmedSlug = slug.trim();
  if (!trimmedSlug) {
    return null;
  }

  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const params: Record<string, string | number | boolean | undefined> = {
    "where[slug][equals]": trimmedSlug,
    "where[editorialStatus][equals]": "published",
    "where[_status][equals]": "published",
    limit: 1,
    depth: options.depth ?? 0,
  };

  const url = buildQueryUrl(config.apiBaseUrl, "pages", params);
  const res = await fetchValidatedJson(
    url,
    pagesListResponseSchema,
    config,
    fetchFn
  );

  return res.docs.find(isExplicitlyPublished) ?? null;
}

/**
 * Fetches all public Media assets for build-time local mirroring into `public/cms-media/`.
 */
export async function fetchMediaAssets(
  options: CmsClientOptions = {}
): Promise<CmsMedia[]> {
  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;

  const url = buildQueryUrl(config.apiBaseUrl, "media", {
    limit: 200,
    depth: 0,
  });

  const res = await fetchValidatedJson(
    url,
    mediaListResponseSchema,
    config,
    fetchFn
  );
  return res.docs;
}
