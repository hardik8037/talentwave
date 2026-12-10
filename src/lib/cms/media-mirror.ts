import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fetchMediaAssets, type FetchLike } from "./client";
import { getCmsConfig, type CmsRuntimeConfig } from "./config";
import type { CmsMedia } from "./schemas";

export interface MirroredMediaManifestEntry {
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

export interface MirroredMediaManifest {
  syncedAt: string | null;
  entries: Record<string, MirroredMediaManifestEntry>;
}

export interface SyncCmsMediaResult {
  syncedCount: number;
  reusedCount: number;
  skippedCount: number;
  manifestPath: string;
  outputDir: string;
  manifest: MirroredMediaManifest;
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "application/pdf": "pdf",
};

const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "avif",
  "gif",
  "pdf",
]);

function sanitizeFileStem(rawFilename: string): string {
  const parsed = path.parse(path.basename(rawFilename));
  const cleaned = parsed.name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned.slice(0, 64) || "asset";
}

export const DEFAULT_ALLOWED_MEDIA_CDN_ORIGINS = [
  "https://media.talentwavedigital.com",
] as const;

export function resolveValidatedDownloadUrl(
  media: CmsMedia,
  cmsOrigin: string,
  allowedCdnOrigins: readonly string[] = DEFAULT_ALLOWED_MEDIA_CDN_ORIGINS
): string | null {
  const rawUrl = typeof media.url === "string" ? media.url.trim() : "";
  if (!rawUrl) {
    return null;
  }

  let candidate: string;
  if (rawUrl.startsWith("/") && !rawUrl.startsWith("//")) {
    candidate = `${cmsOrigin.replace(/\/+$/, "")}${rawUrl}`;
  } else {
    candidate = rawUrl;
  }

  const normalizedCdnOrigins = new Set<string>();
  for (const origin of allowedCdnOrigins) {
    try {
      const cdnParsed = new URL(origin);
      if (cdnParsed.protocol === "https:") {
        normalizedCdnOrigins.add(cdnParsed.origin);
      }
    } catch {
      // Ignore invalid CDN origin strings
    }
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (parsed.origin === cmsOrigin) {
      return parsed.toString();
    }
    if (
      parsed.protocol === "https:" &&
      normalizedCdnOrigins.has(parsed.origin)
    ) {
      return parsed.toString();
    }
    if (parsed.pathname.startsWith("/api/media/")) {
      return `${cmsOrigin.replace(/\/+$/, "")}${parsed.pathname}${parsed.search}`;
    }
    return null;
  } catch {
    return null;
  }
}

function verifyBinaryMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 4) {
    return false;
  }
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
    case "application/pdf":
      return buf.subarray(0, 5).toString("ascii") === "%PDF-";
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

/**
 * Mirrors public CMS media assets into `public/cms-media/` using deterministic SHA-256 filenames.
 */
export async function syncCmsMediaToPublic(
  options: {
    config?: CmsRuntimeConfig;
    fetchFn?: FetchLike;
    outputDir?: string;
    manifestPath?: string;
  } = {}
): Promise<SyncCmsMediaResult> {
  const config = options.config ?? getCmsConfig();
  const fetchFn = options.fetchFn ?? fetch;
  const outputDir =
    options.outputDir ?? path.resolve(process.cwd(), "public/cms-media");
  const manifestPath =
    options.manifestPath ??
    path.resolve(process.cwd(), "src/lib/cms/media-manifest.json");

  await fs.mkdir(outputDir, { recursive: true });

  const docs = await fetchMediaAssets({ config, fetchFn });
  const entries: Record<string, MirroredMediaManifestEntry> = {};
  let syncedCount = 0;
  let reusedCount = 0;
  let skippedCount = 0;

  for (const doc of docs) {
    const mimeType =
      typeof doc.mimeType === "string" ? doc.mimeType.trim().toLowerCase() : "";
    const mappedExt = MIME_TO_EXT[mimeType];
    if (!mappedExt) {
      skippedCount += 1;
      continue;
    }

    const downloadUrl = resolveValidatedDownloadUrl(doc, config.cmsOrigin);
    if (!downloadUrl) {
      skippedCount += 1;
      continue;
    }

    const expectedSha =
      typeof doc.sha256 === "string" ? doc.sha256.trim().toLowerCase() : "";
    const rawFilename =
      typeof doc.filename === "string" && doc.filename.trim()
        ? doc.filename.trim()
        : `${String(doc.id)}.${mappedExt}`;

    const rawExt = path.extname(rawFilename).replace(/^\./, "").toLowerCase();
    const ext = ALLOWED_EXTENSIONS.has(rawExt) ? rawExt : mappedExt;
    const stem = sanitizeFileStem(rawFilename);

    let finalSha = expectedSha;
    let deterministicName = expectedSha
      ? `${stem}-${expectedSha.slice(0, 12)}.${ext}`
      : "";
    let targetPath = deterministicName
      ? resolveContainedFilePath(outputDir, deterministicName)
      : "";

    let alreadyVerified = false;
    if (targetPath && expectedSha) {
      try {
        const existingBytes = await fs.readFile(targetPath);
        const existingHash = crypto
          .createHash("sha256")
          .update(existingBytes)
          .digest("hex");
        if (existingHash === expectedSha) {
          alreadyVerified = true;
          reusedCount += 1;
        }
      } catch {
        // File does not exist yet
      }
    }

    if (!alreadyVerified) {
      const response = await fetchFn(downloadUrl, {
        method: "GET",
        signal: AbortSignal.timeout(config.requestTimeoutMs),
      });
      if (!response.ok) {
        throw new Error(
          `Failed to mirror CMS media asset ${String(doc.id)} (HTTP ${response.status}).`
        );
      }

      const buf = Buffer.from(await response.arrayBuffer());
      if (!verifyBinaryMagicBytes(buf, mimeType)) {
        throw new Error(
          `Downloaded CMS media ${String(doc.id)} failed MIME signature verification (${mimeType}).`
        );
      }

      const actualSha = crypto.createHash("sha256").update(buf).digest("hex");
      if (expectedSha && actualSha !== expectedSha) {
        throw new Error(
          `SHA-256 mismatch while mirroring CMS media ${String(doc.id)}.`
        );
      }

      finalSha = actualSha;
      deterministicName = `${stem}-${actualSha.slice(0, 12)}.${ext}`;
      targetPath = resolveContainedFilePath(outputDir, deterministicName);
      await fs.writeFile(targetPath, buf);
      syncedCount += 1;
    }

    const entry: MirroredMediaManifestEntry = {
      id: String(doc.id),
      localPath: `/cms-media/${deterministicName}`,
      filename: deterministicName,
      sha256: finalSha,
      mimeType,
      width: typeof doc.width === "number" ? doc.width : null,
      height: typeof doc.height === "number" ? doc.height : null,
      altText: typeof doc.altText === "string" ? doc.altText : "",
      isDecorative: doc.isDecorative === true,
      sourcePath: typeof doc.sourcePath === "string" ? doc.sourcePath : null,
    };

    entries[entry.id] = entry;
    if (entry.sha256) {
      entries[`sha256:${entry.sha256}`] = entry;
    }
    if (entry.sourcePath) {
      entries[`source:${entry.sourcePath}`] = entry;
    }
  }

  const manifest: MirroredMediaManifest = {
    syncedAt: new Date().toISOString(),
    entries,
  };

  await fs.writeFile(
    manifestPath,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8"
  );

  return {
    syncedCount,
    reusedCount,
    skippedCount,
    manifestPath,
    outputDir,
    manifest,
  };
}
