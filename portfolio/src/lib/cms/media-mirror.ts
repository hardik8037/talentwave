import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { getPortfolioCmsConfig, type PortfolioCmsConfig } from "./config";
import {
  cmsMediaObjectSchema,
  cmsPortfolioProjectSchema,
  type CmsMediaDoc,
} from "./types";

export interface MirroredPortfolioMediaEntry {
  id: string;
  localPath: string;
  filename: string;
  sha256: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  altText: string;
  isDecorative: boolean;
  sourcePath: string | null;
}

export interface MirroredPortfolioMediaManifest {
  syncedAt: string | null;
  entries: Record<string, MirroredPortfolioMediaEntry>;
}

export interface SyncPortfolioMediaResult {
  syncedCount: number;
  reusedCount: number;
  skippedCount: number;
  manifestPath: string;
  outputDir: string;
  manifest: MirroredPortfolioMediaManifest;
}

export type FetchLike = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>;

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

function sanitizeFileStem(rawFilename: string): string {
  const parsed = path.parse(path.basename(rawFilename));
  const cleaned = parsed.name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned.slice(0, 64) || "asset";
}

function verifyBinaryMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 4) return false;
  switch (mimeType) {
    case "image/png":
      return (
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47
      );
    case "image/jpeg":
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case "image/webp":
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString("ascii") === "RIFF" &&
        buf.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "image/gif":
      return buf.subarray(0, 3).toString("ascii") === "GIF";
    case "image/avif":
      return (
        buf.length >= 12 &&
        buf.subarray(4, 8).toString("ascii") === "ftyp"
      );
    default:
      return false;
  }
}

function resolveContainedFilePath(baseDir: string, filename: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, filename);
  if (
    resolvedTarget === resolvedBase ||
    !resolvedTarget.startsWith(`${resolvedBase}${path.sep}`)
  ) {
    throw new Error(`Unsafe target file path rejected: ${filename}`);
  }
  return resolvedTarget;
}

function resolveMediaDownloadUrl(media: CmsMediaDoc, cmsOrigin: string): string | null {
  const rawUrl = typeof media.url === "string" ? media.url.trim() : "";
  if (!rawUrl) return null;
  const candidate = rawUrl.startsWith("/")
    ? `${cmsOrigin.replace(/\/+$/, "")}${rawUrl}`
    : rawUrl;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (parsed.pathname.startsWith("/api/media/")) {
      return `${cmsOrigin.replace(/\/+$/, "")}${parsed.pathname}${parsed.search}`;
    }
    if (parsed.origin === cmsOrigin || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

const paginatedProjectsSchema = z.object({
  docs: z.array(cmsPortfolioProjectSchema),
});

const paginatedMediaSchema = z.object({
  docs: z.array(cmsMediaObjectSchema),
});

async function fetchJsonChecked<T>(
  url: string,
  schema: z.ZodType<T>,
  timeoutMs: number,
  fetchFn: FetchLike
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`CMS request returned HTTP ${res.status} for ${url}`);
    }
    const json = await res.json();
    return schema.parse(json);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Mirrors all media assets referenced by published PortfolioProjects (plus shared portfolio
 * visuals like `/portfolio-media/talentwave-logo.png` and `/portfolio-media/portfolio-hero-artwork.jpg`)
 * into `portfolio/public/cms-media/` so static exports serve self-contained verified binaries.
 */
export async function syncPortfolioCmsMediaToPublic(
  options: {
    config?: PortfolioCmsConfig;
    fetchFn?: FetchLike;
    outputDir?: string;
    manifestPath?: string;
  } = {}
): Promise<SyncPortfolioMediaResult> {
  const config = options.config ?? getPortfolioCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;
  const outputDir =
    options.outputDir ?? path.resolve(process.cwd(), "public/cms-media");
  const manifestPath =
    options.manifestPath ??
    path.resolve(process.cwd(), "src/lib/cms/media-manifest.json");

  await fs.mkdir(outputDir, { recursive: true });

  const mediaById = new Map<string, CmsMediaDoc>();

  const projectsUrl = new URL(`${config.cmsOrigin}/api/portfolio-projects`);
  projectsUrl.searchParams.set("limit", "100");
  projectsUrl.searchParams.set("depth", "2");
  projectsUrl.searchParams.set("sort", "displayOrder");
  projectsUrl.searchParams.set("where[editorialStatus][equals]", "published");
  projectsUrl.searchParams.set("where[_status][equals]", "published");

  const projectsRes = await fetchJsonChecked(
    projectsUrl.toString(),
    paginatedProjectsSchema,
    config.timeoutMs,
    fetchFn
  );

  const collectMedia = (rel: unknown) => {
    if (rel && typeof rel === "object" && "id" in rel) {
      const parsed = cmsMediaObjectSchema.safeParse(rel);
      if (parsed.success) {
        mediaById.set(parsed.data.id, parsed.data);
      }
    }
  };

  for (const project of projectsRes.docs) {
    if (project.editorialStatus !== "published" || project._status === "draft") {
      continue;
    }
    collectMedia(project.projectLogo);
    collectMedia(project.featuredImage);
    for (const item of project.galleryImages ?? []) {
      collectMedia(item.image);
    }
  }

  // Also check shared portfolio assets (/portfolio-media/*) if stored in CMS Media
  const sharedMediaUrl = new URL(`${config.cmsOrigin}/api/media`);
  sharedMediaUrl.searchParams.set("limit", "20");
  sharedMediaUrl.searchParams.set(
    "where[sourcePath][like]",
    "/portfolio-media/"
  );
  try {
    const sharedRes = await fetchJsonChecked(
      sharedMediaUrl.toString(),
      paginatedMediaSchema,
      config.timeoutMs,
      fetchFn
    );
    for (const doc of sharedRes.docs) {
      mediaById.set(doc.id, doc);
    }
  } catch {
    // Shared portfolio assets are optional in CMS if local assets exist
  }

  const entries: Record<string, MirroredPortfolioMediaEntry> = {};
  let syncedCount = 0;
  let reusedCount = 0;
  let skippedCount = 0;

  for (const doc of mediaById.values()) {
    const mimeType =
      typeof doc.mimeType === "string" ? doc.mimeType.trim().toLowerCase() : "";
    const mappedExt = MIME_TO_EXT[mimeType];
    if (!mappedExt) {
      skippedCount += 1;
      continue;
    }

    const downloadUrl = resolveMediaDownloadUrl(doc, config.cmsOrigin);
    if (!downloadUrl) {
      skippedCount += 1;
      continue;
    }

    const expectedSha =
      typeof doc.sha256 === "string" ? doc.sha256.trim().toLowerCase() : "";
    const stem = sanitizeFileStem(doc.filename || String(doc.id));
    const deterministicName = `${stem}-${expectedSha ? expectedSha.slice(0, 12) : doc.id.slice(0, 12)}.${mappedExt}`;
    const targetPath = resolveContainedFilePath(outputDir, deterministicName);
    const publicLocalPath = `/cms-media/${deterministicName}`;

    let reused = false;
    try {
      const existingBuf = await fs.readFile(targetPath);
      const actualSha = crypto.createHash("sha256").update(existingBuf).digest("hex");
      if (
        (!expectedSha || actualSha === expectedSha) &&
        verifyBinaryMagicBytes(existingBuf, mimeType)
      ) {
        reused = true;
      }
    } catch {
      reused = false;
    }

    let finalSha = expectedSha;
    if (!reused) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), config.timeoutMs);
      try {
        const res = await fetchFn(downloadUrl, {
          method: "GET",
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(
            `Failed to mirror CMS media ${doc.id}: HTTP ${res.status}`
          );
        }
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length === 0 || buf.length > 6 * 1024 * 1024) {
          throw new Error(`Invalid media payload size for ${doc.id}.`);
        }
        if (!verifyBinaryMagicBytes(buf, mimeType)) {
          throw new Error(
            `Magic byte verification failed for CMS media ${doc.id} (${mimeType}).`
          );
        }
        finalSha = crypto.createHash("sha256").update(buf).digest("hex");
        if (expectedSha && finalSha !== expectedSha) {
          throw new Error(
            `SHA-256 checksum mismatch for CMS media ${doc.id}.`
          );
        }
        await fs.writeFile(targetPath, buf);
        syncedCount += 1;
      } finally {
        clearTimeout(timer);
      }
    } else {
      reusedCount += 1;
    }

    entries[doc.id] = {
      id: doc.id,
      localPath: publicLocalPath,
      filename: deterministicName,
      sha256: finalSha,
      mimeType,
      width: doc.width ?? null,
      height: doc.height ?? null,
      altText: doc.isDecorative ? "" : doc.altText || doc.filename || "",
      isDecorative: doc.isDecorative === true,
      sourcePath: doc.sourcePath ?? null,
    };
  }

  const manifest: MirroredPortfolioMediaManifest = {
    syncedAt: new Date().toISOString(),
    entries,
  };

  await fs.mkdir(path.dirname(manifestPath), { recursive: true });
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  return {
    syncedCount,
    reusedCount,
    skippedCount,
    manifestPath,
    outputDir,
    manifest,
  };
}
