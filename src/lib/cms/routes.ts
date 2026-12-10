import type { CmsMappedPage } from "./mappers";

export const EMPTY_DYNAMIC_SENTINEL = "__cms-empty";

/**
 * Reserved top-level route segments managed by dedicated App Router routes or applications.
 * Dynamic `[slug]` pages must never shadow or override these paths.
 */
export const RESERVED_STATIC_SLUGS = new Set<string>([
  "home",
  "about",
  "services",
  "blog",
  "contact",
  "privacy-policy",
  "terms",
  "hero-concepts",
  "api",
  "admin",
  "preview",
  "work",
]);

/**
 * Normalizes a CMS page slug and reports whether it belongs to the dynamic `[slug]` route.
 */
export function isPublishableDynamicCmsPage(
  page: CmsMappedPage | null | undefined
): page is CmsMappedPage {
  if (!page || !page.isPublished) {
    return false;
  }
  const normalized = page.slug.trim().toLowerCase();
  if (!normalized || normalized.includes("/")) {
    return false;
  }
  return !RESERVED_STATIC_SLUGS.has(normalized);
}
