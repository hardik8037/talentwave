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

  const s3Plugin = s3Storage({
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

  if (!env.R2_ENABLED) {
    return s3Plugin;
  }

  // Payload's built-in string adminThumbnail reads originalDoc.sizes[name].url from the DB,
  // which retains legacy `/api/media/file/...` paths and bypasses generateFileURL on R2 reads.
  return async (incomingConfig) => {
    const nextConfig = await s3Plugin(incomingConfig);
    return {
      ...nextConfig,
      collections: (nextConfig.collections || []).map((collection) => {
        if (
          !Object.prototype.hasOwnProperty.call(
            normalizedCollections,
            collection.slug
          ) ||
          typeof collection.upload !== "object"
        ) {
          return collection;
        }

        const collOptions =
          normalizedCollections[
            collection.slug as keyof S3StorageOptions["collections"]
          ];
        const configuredPrefix =
          collOptions &&
          typeof collOptions === "object" &&
          typeof collOptions.prefix === "string"
            ? collOptions.prefix
            : undefined;
        const existingAdminThumbnail = collection.upload.adminThumbnail;
        const sizeName =
          typeof existingAdminThumbnail === "string"
            ? existingAdminThumbnail
            : "thumbnail";

        return {
          ...collection,
          forceSelect: {
            ...(typeof collection.forceSelect === "object" &&
            collection.forceSelect !== null
              ? collection.forceSelect
              : {}),
            prefix: true,
          },
          upload: {
            ...collection.upload,
            adminThumbnail:
              typeof existingAdminThumbnail === "function"
                ? existingAdminThumbnail
                : ({ doc }) => {
                    const sizes = doc?.sizes as
                      | Record<string, { filename?: unknown } | undefined>
                      | undefined;
                    const thumbFilename = sizes?.[sizeName]?.filename;
                    if (
                      typeof thumbFilename !== "string" ||
                      !thumbFilename.trim()
                    ) {
                      return null;
                    }
                    const prefix =
                      typeof doc?.prefix === "string" && doc.prefix.trim()
                        ? doc.prefix
                        : configuredPrefix;
                    return buildR2PublicFileUrl({
                      filename: thumbFilename,
                      prefix,
                      publicBaseUrl: (envOverride ?? getEnv()).R2_PUBLIC_URL,
                    });
                  },
          },
        };
      }),
    };
  };
}
