import fs from "node:fs/promises";
import path from "node:path";
import type { Payload } from "payload";

export const LEGACY_MAPPING_VERSION = 1;

export interface LegacyEntityMapRecord {
  legacyId: string;
  payloadId: string;
  slug: string;
  updatedAt: string;
}

export interface MediaMapRecord {
  sourcePath: string;
  sha256: string;
  payloadId: string;
  filename: string;
  updatedAt: string;
}

export interface LegacyMappingManifest {
  version: number;
  sourceDatabase: "talentwave_cms";
  destinationDatabase: "talentwave_payload";
  updatedAt: string;
  blogCategories: Record<string, LegacyEntityMapRecord>;
  services: Record<string, LegacyEntityMapRecord>;
  blogPosts: Record<string, LegacyEntityMapRecord>;
  mediaByKey: Record<string, MediaMapRecord>;
}

export function createEmptyManifest(): LegacyMappingManifest {
  return {
    version: LEGACY_MAPPING_VERSION,
    sourceDatabase: "talentwave_cms",
    destinationDatabase: "talentwave_payload",
    updatedAt: new Date().toISOString(),
    blogCategories: {},
    services: {},
    blogPosts: {},
    mediaByKey: {},
  };
}

export function buildMediaCacheKey(sourcePath: string, sha256: string): string {
  return `${sourcePath.trim()}::${sha256.trim().toLowerCase()}`;
}

export async function loadMappingManifest(
  manifestPath: string
): Promise<LegacyMappingManifest> {
  try {
    const raw = await fs.readFile(manifestPath, "utf8");
    const parsed = JSON.parse(raw) as Partial<LegacyMappingManifest>;
    return {
      version: parsed.version ?? LEGACY_MAPPING_VERSION,
      sourceDatabase: "talentwave_cms",
      destinationDatabase: "talentwave_payload",
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      blogCategories: parsed.blogCategories ?? {},
      services: parsed.services ?? {},
      blogPosts: parsed.blogPosts ?? {},
      mediaByKey: parsed.mediaByKey ?? {},
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") {
      return createEmptyManifest();
    }
    throw error;
  }
}

/**
 * Atomically persists mapping state via temp-file + rename to guarantee crash safety on retries.
 */
export async function saveMappingManifest(
  manifestPath: string,
  manifest: LegacyMappingManifest
): Promise<void> {
  const dir = path.dirname(manifestPath);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = `${manifestPath}.${process.pid}.tmp`;
  const nextManifest: LegacyMappingManifest = {
    ...manifest,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(tempPath, `${JSON.stringify(nextManifest, null, 2)}\n`, "utf8");
  await fs.rename(tempPath, manifestPath);
}

/**
 * Looks up an existing Payload document by `legacyId` first, then falls back to unique `slug`.
 */
export async function findExistingDocumentId(
  payload: Payload,
  collection: "services" | "blog-posts" | "blog-categories",
  legacyId: string,
  slug: string
): Promise<string | null> {
  const byLegacyId = await payload.find({
    collection,
    where: { legacyId: { equals: legacyId } },
    limit: 1,
    overrideAccess: true,
    depth: 0,
  });
  if (byLegacyId.docs[0]?.id) {
    return String(byLegacyId.docs[0].id);
  }

  const bySlug = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    limit: 1,
    overrideAccess: true,
    depth: 0,
  });
  return bySlug.docs[0]?.id ? String(bySlug.docs[0].id) : null;
}

/**
 * Deduplicates Media imports by exact `sha256` checksum or matching `sourcePath`.
 */
export async function findExistingMediaBySourceOrHash(
  payload: Payload,
  sourcePath: string,
  sha256: string
): Promise<string | null> {
  const byHash = await payload.find({
    collection: "media",
    where: { sha256: { equals: sha256 } },
    limit: 1,
    overrideAccess: true,
    depth: 0,
  });
  if (byHash.docs[0]?.id) {
    return String(byHash.docs[0].id);
  }

  const bySource = await payload.find({
    collection: "media",
    where: { sourcePath: { equals: sourcePath } },
    limit: 1,
    overrideAccess: true,
    depth: 0,
  });
  return bySource.docs[0]?.id ? String(bySource.docs[0].id) : null;
}

/**
 * Resolves a legacy string category (e.g. "SEO", "Web Development") to its Payload category UUID.
 */
export function resolveBlogCategoryId(
  categories: Array<{ id: string; name: string; slug: string }>,
  legacyCategoryName: string
): string {
  const normalizedTarget = legacyCategoryName.trim().toLowerCase();
  const match = categories.find(
    (cat) =>
      cat.name.trim().toLowerCase() === normalizedTarget ||
      cat.slug.trim().toLowerCase() === normalizedTarget
  );
  if (!match) {
    throw new Error(
      `Cannot resolve legacy blog category '${legacyCategoryName}' to a migrated Payload category.`
    );
  }
  return match.id;
}

export interface SlugResolutionResult {
  resolvedIds: string[];
  missingSlugs: string[];
}

/**
 * Pass-2 relationship resolver translating legacy `relatedSlugs[]` arrays to Payload UUIDs.
 */
export function resolveRelatedIdsBySlugs(
  relatedSlugs: string[],
  slugToPayloadId: ReadonlyMap<string, string>,
  excludeSelfSlug?: string
): SlugResolutionResult {
  const resolvedIds: string[] = [];
  const missingSlugs: string[] = [];
  const seenIds = new Set<string>();

  for (const rawSlug of relatedSlugs) {
    const slug = rawSlug.trim();
    if (!slug || slug === excludeSelfSlug) {
      continue;
    }
    const targetId = slugToPayloadId.get(slug);
    if (!targetId) {
      missingSlugs.push(slug);
      continue;
    }
    if (!seenIds.has(targetId)) {
      seenIds.add(targetId);
      resolvedIds.push(targetId);
    }
  }

  return { resolvedIds, missingSlugs };
}

export function buildTwoPassMigrationOrder(): readonly string[] {
  return [
    "pass0:verify-owner-and-backups",
    "pass1a:media-assets-by-source-and-sha256",
    "pass1b:blog-categories-with-legacyId",
    "pass1c:services-with-structured-children-without-relatedServices",
    "pass1d:blog-posts-with-lexical-and-toc-without-relatedPosts",
    "pass1e:website-settings-global",
    "pass2:resolve-relatedServices-and-relatedPosts-by-slug-map",
    "pass3:verify-counts-hashes-and-rest-draft-isolation",
  ] as const;
}
