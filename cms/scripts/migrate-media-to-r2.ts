import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import dotenv from "dotenv";
import pg from "pg";
import sharp from "sharp";
import { buildR2PublicFileUrl } from "../src/lib/storage/r2";

export interface MediaMigrationManifestItem {
  mediaId: string;
  role: "original" | "size:thumbnail" | "size:card" | "size:hero";
  filename: string;
  localRelativePath: string;
  prefix: string;
  r2Key: string;
  r2PublicUrl: string;
  mimeType: string;
  filesize: number;
  width: number;
  height: number;
  sha256: string;
}

export interface MediaMigrationManifest {
  generatedAt: string;
  sourceDatabase: string;
  publicBaseUrl: string;
  totalMediaRecords: number;
  totalObjects: number;
  totalBytes: number;
  unreferencedLocalFiles: string[];
  mismatches: string[];
  objects: MediaMigrationManifestItem[];
}

export interface R2UploadConfig {
  bucket: string;
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string;
}

export interface R2UploadClientLike {
  send(command: HeadObjectCommand | PutObjectCommand): Promise<{
    ContentLength?: number;
    Metadata?: Record<string, string>;
  }>;
}

const DEFAULT_PUBLIC_BASE_URL = "https://media.talentwavedigital.com";
const PLACEHOLDER_PATTERN = /(REPLACE_WITH|^placeholder$|example\.r2\.cloudflarestorage\.com)/i;

interface NeonMediaRow {
  id: string;
  prefix: string | null;
  filename: string;
  mime_type: string;
  filesize: string | number;
  width: string | number;
  height: string | number;
  sha256: string | null;
  sizes_thumbnail_filename: string | null;
  sizes_thumbnail_mime_type: string | null;
  sizes_thumbnail_filesize: string | number | null;
  sizes_thumbnail_width: string | number | null;
  sizes_thumbnail_height: string | number | null;
  sizes_card_filename: string | null;
  sizes_card_mime_type: string | null;
  sizes_card_filesize: string | number | null;
  sizes_card_width: string | number | null;
  sizes_card_height: string | number | null;
  sizes_hero_filename: string | null;
  sizes_hero_mime_type: string | null;
  sizes_hero_filesize: string | number | null;
  sizes_hero_width: string | number | null;
  sizes_hero_height: string | number | null;
}

async function loadLocalEnvMap(cmsRoot: string): Promise<Record<string, string | undefined>> {
  const merged: Record<string, string | undefined> = {};
  for (const filename of [".env", ".env.neon.local", ".env.r2.local"]) {
    const filePath = path.join(cmsRoot, filename);
    try {
      const content = await fs.readFile(filePath, "utf8");
      const parsed = dotenv.parse(content);
      for (const [key, value] of Object.entries(parsed)) {
        if (value !== undefined && value.trim() !== "") {
          merged[key] = value;
        }
      }
    } catch {
      // File may not exist; ignore cleanly
    }
  }
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined && value.trim() !== "") {
      merged[key] = value;
    }
  }
  return merged;
}

function detectMimeFromSharpFormat(format: string | undefined): string {
  if (!format) {
    return "unknown";
  }
  if (format === "jpeg") {
    return "image/jpeg";
  }
  return `image/${format}`;
}

/**
 * Resolves exact Payload S3/R2 object key matching `@payloadcms/storage-s3`.
 */
export function resolveR2ObjectKey(prefix: string | null | undefined, filename: string): string {
  const cleanPrefix = (prefix ?? "media").trim().replace(/^\/+|\/+$/g, "");
  const cleanFilename = path.posix.basename(filename.trim());
  return cleanPrefix ? `${cleanPrefix}/${cleanFilename}` : cleanFilename;
}

/**
 * Inventories local `media-uploads/` binaries read-only against the target Payload DB `media` rows.
 * Never mutates the database or deletes local files.
 */
export async function buildVerifiedMediaMigrationManifest(options?: {
  cmsRoot?: string;
  publicBaseUrl?: string;
  databaseUrl?: string;
}): Promise<MediaMigrationManifest> {
  const cmsRoot = options?.cmsRoot ?? process.cwd();
  const envMap = await loadLocalEnvMap(cmsRoot);
  const databaseUrl =
    options?.databaseUrl ??
    envMap.NEON_DIRECT_DATABASE_URL ??
    envMap.PAYLOAD_DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "Missing NEON_DIRECT_DATABASE_URL or PAYLOAD_DATABASE_URL for read-only media inventory."
    );
  }

  const publicBaseUrl = (
    options?.publicBaseUrl ??
    envMap.R2_PUBLIC_URL ??
    DEFAULT_PUBLIC_BASE_URL
  )
    .trim()
    .replace(/\/+$/, "");

  const mediaDir = path.join(cmsRoot, "media-uploads");
  const diskFiles = (await fs.readdir(mediaDir)).sort();
  const expectedFiles = new Set<string>();
  const mismatches: string[] = [];
  const objects: MediaMigrationManifestItem[] = [];
  let totalBytes = 0;

  const client = new pg.Client({
    connectionString: databaseUrl,
    options: "-c default_transaction_read_only=on",
  });
  await client.connect();

  let sourceDatabase = "unknown";
  let rows: NeonMediaRow[] = [];

  try {
    const dbNameRes = await client.query<{ db: string }>("SELECT current_database() AS db");
    sourceDatabase = dbNameRes.rows[0]?.db ?? "unknown";

    const res = await client.query<NeonMediaRow>(`
      SELECT id, prefix, filename, mime_type, filesize, width, height, sha256,
        sizes_thumbnail_filename, sizes_thumbnail_mime_type, sizes_thumbnail_filesize, sizes_thumbnail_width, sizes_thumbnail_height,
        sizes_card_filename, sizes_card_mime_type, sizes_card_filesize, sizes_card_width, sizes_card_height,
        sizes_hero_filename, sizes_hero_mime_type, sizes_hero_filesize, sizes_hero_width, sizes_hero_height
      FROM media
      ORDER BY filename;
    `);
    rows = res.rows;
  } finally {
    await client.end();
  }

  async function verifyAndRecord(args: {
    mediaId: string;
    role: MediaMigrationManifestItem["role"];
    prefix: string;
    filename: string;
    expectedMime: string;
    expectedSize: number;
    expectedWidth: number;
    expectedHeight: number;
    expectedSha256?: string | null;
  }) {
    expectedFiles.add(args.filename);
    const absPath = path.join(mediaDir, args.filename);
    let buf: Buffer;
    try {
      buf = await fs.readFile(absPath);
    } catch {
      mismatches.push(`MISSING_ON_DISK: ${args.filename}`);
      return;
    }

    const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
    const meta = await sharp(buf).metadata();
    const detectedMime = detectMimeFromSharpFormat(meta.format);

    if (buf.byteLength !== args.expectedSize) {
      mismatches.push(`SIZE_MISMATCH(${args.filename}): disk=${buf.byteLength} db=${args.expectedSize}`);
    }
    if (detectedMime !== args.expectedMime) {
      mismatches.push(`MIME_MISMATCH(${args.filename}): disk=${detectedMime} db=${args.expectedMime}`);
    }
    if ((meta.width ?? 0) !== args.expectedWidth || (meta.height ?? 0) !== args.expectedHeight) {
      mismatches.push(`DIM_MISMATCH(${args.filename}): disk=${meta.width}x${meta.height} db=${args.expectedWidth}x${args.expectedHeight}`);
    }
    if (args.expectedSha256 && sha256 !== args.expectedSha256) {
      mismatches.push(`SHA256_MISMATCH(${args.filename})`);
    }

    const r2Key = resolveR2ObjectKey(args.prefix, args.filename);
    totalBytes += buf.byteLength;
    objects.push({
      mediaId: args.mediaId,
      role: args.role,
      filename: args.filename,
      localRelativePath: `media-uploads/${args.filename}`,
      prefix: args.prefix,
      r2Key,
      r2PublicUrl: buildR2PublicFileUrl({
        filename: args.filename,
        prefix: args.prefix,
        publicBaseUrl,
      }),
      mimeType: detectedMime,
      filesize: buf.byteLength,
      width: meta.width ?? 0,
      height: meta.height ?? 0,
      sha256,
    });
  }

  for (const row of rows) {
    const prefix = row.prefix || "media";
    await verifyAndRecord({
      mediaId: row.id,
      role: "original",
      prefix,
      filename: row.filename,
      expectedMime: row.mime_type,
      expectedSize: Number(row.filesize),
      expectedWidth: Number(row.width),
      expectedHeight: Number(row.height),
      expectedSha256: row.sha256,
    });

    for (const sizeName of ["thumbnail", "card", "hero"] as const) {
      const sizeFilename = row[`sizes_${sizeName}_filename`];
      if (!sizeFilename) continue;
      await verifyAndRecord({
        mediaId: row.id,
        role: `size:${sizeName}`,
        prefix,
        filename: sizeFilename,
        expectedMime: row[`sizes_${sizeName}_mime_type`] ?? row.mime_type,
        expectedSize: Number(row[`sizes_${sizeName}_filesize`] ?? 0),
        expectedWidth: Number(row[`sizes_${sizeName}_width`] ?? 0),
        expectedHeight: Number(row[`sizes_${sizeName}_height`] ?? 0),
      });
    }
  }

  const unreferencedLocalFiles = diskFiles.filter((file) => !expectedFiles.has(file));
  return {
    generatedAt: new Date().toISOString(),
    sourceDatabase,
    publicBaseUrl,
    totalMediaRecords: rows.length,
    totalObjects: objects.length,
    totalBytes,
    unreferencedLocalFiles,
    mismatches,
    objects,
  };
}

/**
 * Validates server-side Cloudflare R2 credentials cleanly without logging secrets.
 */
export function validateR2UploadConfig(
  env: Record<string, string | undefined>
): R2UploadConfig {
  const bucket = (env.R2_BUCKET ?? "").trim();
  const endpoint = (env.R2_ENDPOINT ?? "").trim();
  const accessKeyId = (env.R2_ACCESS_KEY_ID ?? "").trim();
  const secretAccessKey = (env.R2_SECRET_ACCESS_KEY ?? "").trim();
  const publicBaseUrl = (env.R2_PUBLIC_URL ?? "").trim().replace(/\/+$/, "");

  const checks: Array<[string, string]> = [
    ["R2_BUCKET", bucket],
    ["R2_ENDPOINT", endpoint],
    ["R2_ACCESS_KEY_ID", accessKeyId],
    ["R2_SECRET_ACCESS_KEY", secretAccessKey],
    ["R2_PUBLIC_URL", publicBaseUrl],
  ];

  for (const [name, value] of checks) {
    if (!value || PLACEHOLDER_PATTERN.test(value)) {
      throw new Error(`Missing or placeholder ${name}; cannot upload to Cloudflare R2.`);
    }
  }

  for (const [name, urlStr] of [
    ["R2_ENDPOINT", endpoint],
    ["R2_PUBLIC_URL", publicBaseUrl],
  ] as const) {
    let parsed: URL;
    try {
      parsed = new URL(urlStr);
    } catch {
      throw new Error(`${name} must be a valid HTTPS URL.`);
    }
    if (parsed.protocol !== "https:") {
      throw new Error(`${name} protocol must be https:.`);
    }
  }

  return {
    bucket,
    endpoint,
    accessKeyId,
    secretAccessKey,
    publicBaseUrl,
  };
}

/**
 * Safely uploads verified manifest objects to Cloudflare R2 idempotently.
 * Enforces explicit execution flags (`execute` + `confirmUpload`) and never modifies DB or local files.
 */
export async function executeR2MediaUpload(args: {
  cmsRoot: string;
  manifest: MediaMigrationManifest;
  execute: boolean;
  confirmUpload: boolean;
  uploadConfig: R2UploadConfig;
  s3Client?: R2UploadClientLike;
}): Promise<{
  uploadedCount: number;
  skippedCount: number;
  verifiedCount: number;
}> {
  if (!args.execute || !args.confirmUpload) {
    throw new Error(
      "Upload blocked: both --execute and --confirm-upload flags are required."
    );
  }
  if (args.manifest.mismatches.length > 0) {
    throw new Error(
      `Upload aborted due to local media mismatches: ${args.manifest.mismatches.join("; ")}`
    );
  }

  const client: R2UploadClientLike =
    args.s3Client ??
    new S3Client({
      region: "auto",
      endpoint: args.uploadConfig.endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId: args.uploadConfig.accessKeyId,
        secretAccessKey: args.uploadConfig.secretAccessKey,
      },
    });

  let uploadedCount = 0;
  let skippedCount = 0;
  let verifiedCount = 0;

  for (const item of args.manifest.objects) {
    let alreadySynced = false;
    try {
      const head = await client.send(
        new HeadObjectCommand({
          Bucket: args.uploadConfig.bucket,
          Key: item.r2Key,
        })
      );
      if (
        head.ContentLength === item.filesize &&
        head.Metadata?.sha256 === item.sha256
      ) {
        alreadySynced = true;
      }
    } catch {
      // Object not yet uploaded (404 / NotFound)
    }

    if (alreadySynced) {
      skippedCount += 1;
      verifiedCount += 1;
      continue;
    }

    const bytes = await fs.readFile(path.join(args.cmsRoot, item.localRelativePath));
    await client.send(
      new PutObjectCommand({
        Bucket: args.uploadConfig.bucket,
        Key: item.r2Key,
        Body: bytes,
        ContentType: item.mimeType,
        CacheControl: "public, max-age=31536000, immutable",
        Metadata: {
          sha256: item.sha256,
          media_id: item.mediaId,
        },
      })
    );
    uploadedCount += 1;

    const verifyHead = await client.send(
      new HeadObjectCommand({
        Bucket: args.uploadConfig.bucket,
        Key: item.r2Key,
      })
    );
    if (verifyHead.ContentLength !== item.filesize) {
      throw new Error(
        `Post-upload verification size mismatch for ${item.r2Key} (expected ${item.filesize}, got ${verifyHead.ContentLength ?? "unknown"})`
      );
    }
    verifiedCount += 1;
  }

  return { uploadedCount, skippedCount, verifiedCount };
}

async function main() {
  const cmsRoot = process.cwd();
  const argv = new Set(process.argv.slice(2));
  const execute = argv.has("--execute");
  const confirmUpload = argv.has("--confirm-upload");

  const manifest = await buildVerifiedMediaMigrationManifest({ cmsRoot });
  const manifestPath = path.join(cmsRoot, "backups/r2-media-migration-manifest.json");
  await fs.mkdir(path.dirname(manifestPath), { recursive: true });
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  if (manifest.mismatches.length > 0) {
    throw new Error(`Media verification found mismatches: ${manifest.mismatches.join("; ")}`);
  }

  if (!execute || !confirmUpload) {
    console.log(
      JSON.stringify(
        {
          mode: "dry-run",
          manifestPath: "backups/r2-media-migration-manifest.json",
          sourceDatabase: manifest.sourceDatabase,
          publicBaseUrl: manifest.publicBaseUrl,
          totalMediaRecords: manifest.totalMediaRecords,
          totalObjects: manifest.totalObjects,
          totalBytes: manifest.totalBytes,
          mismatchesCount: manifest.mismatches.length,
          unreferencedLocalFilesCount: manifest.unreferencedLocalFiles.length,
          executedWrites: false,
        },
        null,
        2
      )
    );
    return;
  }

  const envMap = await loadLocalEnvMap(cmsRoot);
  const uploadConfig = validateR2UploadConfig(envMap);
  const result = await executeR2MediaUpload({
    cmsRoot,
    manifest,
    execute,
    confirmUpload,
    uploadConfig,
  });

  console.log(
    JSON.stringify(
      {
        mode: "execute",
        manifestPath: "backups/r2-media-migration-manifest.json",
        bucket: uploadConfig.bucket,
        publicBaseUrl: uploadConfig.publicBaseUrl,
        ...result,
      },
      null,
      2
    )
  );
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  main().catch((err) => {
    console.error("R2 media migration failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
