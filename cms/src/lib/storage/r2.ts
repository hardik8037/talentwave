import type { GenerateFileURL } from "@payloadcms/plugin-cloud-storage/types";
import { s3Storage, type S3StorageOptions } from "@payloadcms/storage-s3";
import type { Plugin } from "payload";
import { getEnv } from "@/lib/env";

export interface R2ReadinessSummary {
  enabled: boolean;
  bucketConfigured: boolean;
  endpointConfigured: boolean;
  publicDomainConfigured: boolean;
  credentialsConfigured: boolean;
}

/**
 * Returns non-sensitive Cloudflare R2 readiness flags for diagnostics and health checks.
 */
export function getR2ReadinessSummary(): R2ReadinessSummary {
  const env = getEnv();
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

/**
 * Generates deterministic public CDN URLs for assets stored in Cloudflare R2.
 */
export const generateR2FileURL: GenerateFileURL = ({ filename, prefix }) => {
  const env = getEnv();
  const publicBaseUrl = env.R2_PUBLIC_URL.replace(/\/+$/, "");
  const keyPath = prefix ? `${prefix}/${filename}` : filename;
  return publicBaseUrl ? `${publicBaseUrl}/${keyPath}` : `/${keyPath}`;
};

/**
 * Builds an S3-compatible Payload storage plugin targeting Cloudflare R2.
 * Ready to bind to the Phase 2 Media upload collection once collections are added.
 */
export function createR2StoragePlugin(
  collections: S3StorageOptions["collections"]
): Plugin {
  const env = getEnv();

  return s3Storage({
    enabled: env.R2_ENABLED,
    alwaysInsertFields: true,
    bucket: env.R2_BUCKET || "talentwave-media",
    collections,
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
