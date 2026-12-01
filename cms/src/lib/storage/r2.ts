import type { GenerateFileURL } from "@payloadcms/plugin-cloud-storage/types";
import { s3Storage, type S3StorageOptions } from "@payloadcms/storage-s3";
import type { Plugin } from "payload";
import { getEnv, type CmsEnv } from "@/lib/env";

export interface R2ReadinessSummary {
  enabled: boolean;
  bucketConfigured: boolean;
  endpointConfigured: boolean;
  publicDomainConfigured: boolean;
  credentialsConfigured: boolean;
}

/**
 * Returns non-sensitive Cloudflare R2 readiness flags for diagnostics and health checks.
 * Never exposes endpoints, bucket secrets, or access credentials.
 */
export function getR2ReadinessSummary(envOverride?: CmsEnv): R2ReadinessSummary {
  const env = envOverride ?? getEnv();
  return {
    enabled: env.R2_ENABLED,
    bucketConfigured: Boolean(env.R2_BUCKET),
    endpointConfigured: Boolean(env.R2_ENDPOINT),
    publicDomainConfigured: Boolean(env.R2_PUBLIC_URL),
    credentialsConfigured: Boolean(
      env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY
    ),
  };
}

function encodeStoragePath(rawPath: string): string {
  return rawPath
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

/**
 * Builds deterministic public CDN URLs for original media assets and generated image sizes in Cloudflare R2.
 */
export function buildR2PublicFileUrl(args: {
  filename: string;
  prefix?: string;
  publicBaseUrl: string;
}): string {
  const cleanBaseUrl = args.publicBaseUrl.trim().replace(/\/+$/, "");
  const cleanPrefix = args.prefix ? encodeStoragePath(args.prefix) : "";
  const cleanFilename = encodeStoragePath(args.filename);
  const objectKey = cleanPrefix
    ? `${cleanPrefix}/${cleanFilename}`
    : cleanFilename;

  return cleanBaseUrl ? `${cleanBaseUrl}/${objectKey}` : `/${objectKey}`;
}

/**
 * Payload `generateFileURL` resolver for original media files and Sharp-generated sizes on R2.
 */
export const generateR2FileURL: GenerateFileURL = ({ filename, prefix }) => {
  const env = getEnv();
  return buildR2PublicFileUrl({
    filename,
    prefix,
    publicBaseUrl: env.R2_PUBLIC_URL,
  });
};

/**
 * Builds the official `@payloadcms/storage-s3` plugin configured for Cloudflare R2 (`region: "auto"`).
 * Remains inert when `R2_ENABLED="false"` so local `media-uploads/` storage stays active,
 * while keeping `alwaysInsertFields: true` for identical database schemas across environments.
 */
export function createR2StoragePlugin(
  collections: S3StorageOptions["collections"],
  envOverride?: CmsEnv
): Plugin {
  const env = envOverride ?? getEnv();

  const resolvePublicFileUrl: GenerateFileURL = ({ filename, prefix }) =>
    buildR2PublicFileUrl({
      filename,
      prefix,
      publicBaseUrl: (envOverride ?? getEnv()).R2_PUBLIC_URL,
    });

  const normalizedCollections: S3StorageOptions["collections"] = {};
  for (const [slug, collConfig] of Object.entries(collections) as Array<
    [keyof S3StorageOptions["collections"], S3StorageOptions["collections"][keyof S3StorageOptions["collections"]]]
  >) {
    if (!collConfig) {
      continue;
    }
    const baseOptions = collConfig === true ? {} : collConfig;
    normalizedCollections[slug] = {
      ...baseOptions,
      generateFileURL:
        envOverride
          ? resolvePublicFileUrl
          : (baseOptions.generateFileURL ?? resolvePublicFileUrl),
    };
  }

  return s3Storage({
    enabled: env.R2_ENABLED,
    alwaysInsertFields: true,
    disableLocalStorage: env.R2_ENABLED,
    bucket: env.R2_BUCKET || "talentwave-media",
    collections: normalizedCollections,
    config: {
      region: "auto",
      endpoint: env.R2_ENDPOINT || "https://example.r2.cloudflarestorage.com",
      forcePathStyle: true,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID || "placeholder",
        secretAccessKey: env.R2_SECRET_ACCESS_KEY || "placeholder",
      },
    },
  });
}
