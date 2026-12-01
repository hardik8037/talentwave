import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, test } from "node:test";
import { HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";
import sharp from "sharp";
import {
  executeR2MediaUpload,
  resolveR2ObjectKey,
  validateR2UploadConfig,
  type MediaMigrationManifest,
} from "../scripts/migrate-media-to-r2";
import { Media } from "../src/collections/Media";
import { parseEnv } from "../src/lib/env";
import { cmsRichTextEditor } from "../src/lib/lexical/editor";
import {
  buildR2PublicFileUrl,
  createR2StoragePlugin,
  getR2ReadinessSummary,
} from "../src/lib/storage/r2";

const BASE_SERVER_ENV = {
  NODE_ENV: "production",
  PAYLOAD_DB_PUSH: "false",
  PAYLOAD_SECRET: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
  PAYLOAD_DATABASE_URL: "postgresql://user:pass@localhost:5432/talentwave_payload",
  NEXT_PUBLIC_CMS_URL: "https://cms.talentwavedigital.com",
  NEXT_PUBLIC_SITE_URL: "https://talentwavedigital.com",
} as const;

describe("Talentwave CMS — Cloudflare R2 Storage Integration", () => {
  test("1. Environment validation keeps R2 disabled by default and rejects incomplete or placeholder R2 config when enabled", () => {
    const disabledEnv = parseEnv({
      ...BASE_SERVER_ENV,
    });
    assert.equal(disabledEnv.R2_ENABLED, false);
    assert.equal(disabledEnv.R2_BUCKET, "");

    assert.throws(
      () =>
        parseEnv({
          ...BASE_SERVER_ENV,
          R2_ENABLED: "true",
        }),
      /R2_BUCKET is required when R2_ENABLED="true"/
    );

    assert.throws(
      () =>
        parseEnv({
          ...BASE_SERVER_ENV,
          R2_ENABLED: "true",
          R2_BUCKET: "talentwave-media",
          R2_ENDPOINT: "http://insecure.r2.cloudflarestorage.com",
          R2_ACCESS_KEY_ID: "key_real_test",
          R2_SECRET_ACCESS_KEY: "secret_real_test",
          R2_PUBLIC_URL: "https://media.talentwavedigital.com",
        }),
      /R2_ENDPOINT must be a valid https:\/\/ S3 API endpoint/
    );

    assert.throws(
      () =>
        parseEnv({
          ...BASE_SERVER_ENV,
          R2_ENABLED: "true",
          R2_BUCKET: "REPLACE_WITH_R2_BUCKET_NAME",
          R2_ENDPOINT: "https://acct123.r2.cloudflarestorage.com",
          R2_ACCESS_KEY_ID: "key_real_test",
          R2_SECRET_ACCESS_KEY: "secret_real_test",
          R2_PUBLIC_URL: "https://media.talentwavedigital.com",
        }),
      /must not use a placeholder value/
    );

    const enabledEnv = parseEnv({
      ...BASE_SERVER_ENV,
      R2_ENABLED: "true",
      R2_BUCKET: "talentwave-media",
      R2_ENDPOINT: "https://acct123.r2.cloudflarestorage.com",
      R2_ACCESS_KEY_ID: "key_real_test",
      R2_SECRET_ACCESS_KEY: "secret_real_test",
      R2_PUBLIC_URL: "https://media.talentwavedigital.com/",
    });
    assert.equal(enabledEnv.R2_ENABLED, true);
    assert.equal(enabledEnv.R2_BUCKET, "talentwave-media");
  });

  test("2. buildR2PublicFileUrl builds deterministic public URLs for originals and generated image sizes", () => {
    assert.equal(
      buildR2PublicFileUrl({
        filename: "stage-0-sculpture.webp",
        prefix: "media",
        publicBaseUrl: "https://media.talentwavedigital.com/",
      }),
      "https://media.talentwavedigital.com/media/stage-0-sculpture.webp"
    );

    assert.equal(
      buildR2PublicFileUrl({
        filename: "stage-0-sculpture-400x300.webp",
        prefix: "media",
        publicBaseUrl: "https://media.talentwavedigital.com",
      }),
      "https://media.talentwavedigital.com/media/stage-0-sculpture-400x300.webp"
    );

    assert.equal(
      buildR2PublicFileUrl({
        filename: "hero image.png",
        prefix: "",
        publicBaseUrl: "https://media.talentwavedigital.com",
      }),
      "https://media.talentwavedigital.com/hero%20image.png"
    );
  });

  test("3. Disabled R2 keeps local media-uploads storage active while inserting consistent prefix field", async () => {
    const disabledEnv = parseEnv({
      ...BASE_SERVER_ENV,
      R2_ENABLED: "false",
    });

    const sanitized = await buildConfig({
      collections: [Media],
      editor: cmsRichTextEditor,
      plugins: [
        createR2StoragePlugin({ media: { prefix: "media" } }, disabledEnv),
      ],
      secret: disabledEnv.PAYLOAD_SECRET,
      db: postgresAdapter({
        idType: "uuid",
        disableCreateDatabase: true,
        push: false,
        pool: { connectionString: disabledEnv.PAYLOAD_DATABASE_URL },
      }),
      sharp,
    });

    const mediaColl = sanitized.collections.find((c) => c.slug === "media");
    assert.ok(mediaColl, "Media collection must exist");
    assert.equal(mediaColl.upload?.staticDir, "media-uploads");
    assert.notEqual(mediaColl.upload?.disableLocalStorage, true);

    const hasPrefixField = mediaColl.fields.some(
      (field) => "name" in field && field.name === "prefix"
    );
    assert.equal(hasPrefixField, true);
  });

  test("4. Enabled R2 disables local storage, configures auto region, and resolves original + image size URLs via afterRead", async () => {
    const enabledEnv = parseEnv({
      ...BASE_SERVER_ENV,
      R2_ENABLED: "true",
      R2_BUCKET: "talentwave-media",
      R2_ENDPOINT: "https://acct123.r2.cloudflarestorage.com",
      R2_ACCESS_KEY_ID: "key_real_test",
      R2_SECRET_ACCESS_KEY: "secret_real_test",
      R2_PUBLIC_URL: "https://media.talentwavedigital.com",
    });

    const sanitized = await buildConfig({
      collections: [Media],
      editor: cmsRichTextEditor,
      plugins: [
        createR2StoragePlugin({ media: { prefix: "media" } }, enabledEnv),
      ],
      secret: enabledEnv.PAYLOAD_SECRET,
      db: postgresAdapter({
        idType: "uuid",
        disableCreateDatabase: true,
        push: false,
        pool: { connectionString: enabledEnv.PAYLOAD_DATABASE_URL },
      }),
      sharp,
    });

    const mediaColl = sanitized.collections.find((c) => c.slug === "media");
    assert.ok(mediaColl, "Media collection must exist");
    assert.equal(mediaColl.upload?.disableLocalStorage, true);

    const sampleDoc = {
      filename: "stage-0-sculpture.webp",
      prefix: "media",
      sizes: {
        thumbnail: { filename: "stage-0-sculpture-400x300.webp" },
        card: { filename: "stage-0-sculpture-800x500.webp" },
        hero: { filename: "stage-0-sculpture-1600x900.webp" },
      },
    };

    type AfterReadHook = (args: Record<string, unknown>) => Promise<string> | string;
    type NamedFieldLike = {
      name?: string;
      fields?: NamedFieldLike[];
      hooks?: { afterRead?: AfterReadHook[] };
    };

    const collectionFields = mediaColl.fields as unknown as NamedFieldLike[];
    const urlField = collectionFields.find((f) => f.name === "url");
    const urlHooks = urlField?.hooks?.afterRead ?? [];
    assert.ok(urlHooks.length >= 1, "Expected afterRead URL hooks on media.url");

    let resolvedMainUrl = "/api/media/file/stage-0-sculpture.webp";
    for (const hook of urlHooks) {
      resolvedMainUrl = await hook({
        data: sampleDoc,
        value: resolvedMainUrl,
        req: { payload: { config: sanitized } },
      });
    }
    assert.equal(
      resolvedMainUrl,
      "https://media.talentwavedigital.com/media/stage-0-sculpture.webp"
    );

    const sizesField = collectionFields.find((f) => f.name === "sizes");
    assert.ok(sizesField && Array.isArray(sizesField.fields));

    for (const [sizeName, sizeFilename] of [
      ["thumbnail", "stage-0-sculpture-400x300.webp"],
      ["card", "stage-0-sculpture-800x500.webp"],
      ["hero", "stage-0-sculpture-1600x900.webp"],
    ] as const) {
      const sizeGroup: NamedFieldLike | undefined = sizesField.fields?.find(
        (f) => f.name === sizeName
      );
      const sizeUrlField: NamedFieldLike | undefined = sizeGroup?.fields?.find(
        (f) => f.name === "url"
      );
      const sizeHooks = sizeUrlField?.hooks?.afterRead ?? [];
      assert.ok(sizeHooks.length >= 1, `Expected afterRead URL hooks on sizes.${sizeName}.url`);

      let resolvedSizeUrl = `/api/media/file/${sizeFilename}`;
      for (const hook of sizeHooks) {
        resolvedSizeUrl = await hook({
          data: sampleDoc,
          value: resolvedSizeUrl,
          req: { payload: { config: sanitized } },
        });
      }
      assert.equal(
        resolvedSizeUrl,
        `https://media.talentwavedigital.com/media/${sizeFilename}`
      );
    }

    assert.equal(
      (mediaColl.forceSelect as Record<string, unknown> | undefined)?.prefix,
      true
    );

    const thumbnailUrlField = collectionFields.find(
      (f) => f.name === "thumbnailURL"
    );
    const thumbnailUrlHooks = thumbnailUrlField?.hooks?.afterRead ?? [];
    assert.ok(
      thumbnailUrlHooks.length >= 1,
      "Expected afterRead hook on media.thumbnailURL"
    );

    let resolvedThumbnailUrl: string | null = "/api/media/file/stage-0-sculpture-400x300.webp";
    for (const hook of thumbnailUrlHooks) {
      resolvedThumbnailUrl = await hook({
        data: sampleDoc,
        originalDoc: {
          ...sampleDoc,
          sizes: {
            thumbnail: {
              filename: "stage-0-sculpture-400x300.webp",
              url: "/api/media/file/stage-0-sculpture-400x300.webp",
            },
          },
        },
        value: resolvedThumbnailUrl,
        req: { payload: { config: sanitized } },
      });
    }
    assert.equal(
      resolvedThumbnailUrl,
      "https://media.talentwavedigital.com/media/stage-0-sculpture-400x300.webp"
    );

    let smallIconThumbnailUrl: string | null = null;
    for (const hook of thumbnailUrlHooks) {
      smallIconThumbnailUrl = await hook({
        data: { filename: "icon.png", sizes: { thumbnail: { filename: null } } },
        originalDoc: {
          filename: "icon.png",
          prefix: "media",
          sizes: { thumbnail: { filename: null, url: null } },
        },
        value: smallIconThumbnailUrl,
        req: { payload: { config: sanitized } },
      });
    }
    assert.equal(smallIconThumbnailUrl, null);
  });

  test("5. Readiness summary exposes booleans only and never leaks R2 credentials or NEXT_PUBLIC_R2_* vars", async () => {
    const enabledEnv = parseEnv({
      ...BASE_SERVER_ENV,
      R2_ENABLED: "true",
      R2_BUCKET: "talentwave-media",
      R2_ENDPOINT: "https://acct123.r2.cloudflarestorage.com",
      R2_ACCESS_KEY_ID: "AKIA_SECRET_KEY_TEST_123",
      R2_SECRET_ACCESS_KEY: "SUPER_SECRET_R2_TOKEN_456",
      R2_PUBLIC_URL: "https://media.talentwavedigital.com",
    });

    const summary = getR2ReadinessSummary(enabledEnv);
    assert.deepEqual(summary, {
      enabled: true,
      bucketConfigured: true,
      endpointConfigured: true,
      publicDomainConfigured: true,
      credentialsConfigured: true,
    });

    const serializedSummary = JSON.stringify(summary);
    assert.equal(serializedSummary.includes("AKIA_SECRET_KEY_TEST_123"), false);
    assert.equal(serializedSummary.includes("SUPER_SECRET_R2_TOKEN_456"), false);
    assert.equal(serializedSummary.includes("acct123.r2.cloudflarestorage.com"), false);

    const envExample = await fs.readFile(
      path.resolve(process.cwd(), ".env.example"),
      "utf8"
    );
    assert.equal(envExample.includes("NEXT_PUBLIC_R2_"), false);
    assert.ok(envExample.includes('R2_ENABLED="false"'));
  });

  test("6. R2 object key builder and credential validator enforce Payload storage-s3 layout and strict HTTPS config", () => {
    assert.equal(resolveR2ObjectKey("media", "logo.png"), "media/logo.png");
    assert.equal(
      resolveR2ObjectKey("/media/", "stage-0-sculpture-400x300.webp"),
      "media/stage-0-sculpture-400x300.webp"
    );
    assert.equal(resolveR2ObjectKey("", "icon.png"), "icon.png");

    assert.throws(
      () =>
        validateR2UploadConfig({
          R2_BUCKET: "talentwave-media",
          R2_ENDPOINT: "",
          R2_ACCESS_KEY_ID: "real-key",
          R2_SECRET_ACCESS_KEY: "real-secret",
          R2_PUBLIC_URL: "https://media.talentwavedigital.com",
        }),
      /Missing or placeholder R2_ENDPOINT/
    );

    const cfg = validateR2UploadConfig({
      R2_BUCKET: "talentwave-media",
      R2_ENDPOINT: "https://acct123.r2.cloudflarestorage.com",
      R2_ACCESS_KEY_ID: "key_test_123",
      R2_SECRET_ACCESS_KEY: "secret_test_456",
      R2_PUBLIC_URL: "https://media.talentwavedigital.com/",
    });
    assert.equal(cfg.publicBaseUrl, "https://media.talentwavedigital.com");
  });

  test("7. executeR2MediaUpload blocks execution without dual flags, skips synced objects, and preserves local files", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-r2-mig-"));
    try {
      await fs.mkdir(path.join(tmpDir, "media-uploads"), { recursive: true });
      const sampleBytes = Buffer.from("sample-png-payload-bytes");
      await fs.writeFile(path.join(tmpDir, "media-uploads/logo.png"), sampleBytes);
      const { createHash } = await import("node:crypto");
      const sha = createHash("sha256").update(sampleBytes).digest("hex");

      const manifest: MediaMigrationManifest = {
        generatedAt: new Date().toISOString(),
        sourceDatabase: "neondb",
        publicBaseUrl: "https://media.talentwavedigital.com",
        totalMediaRecords: 1,
        totalObjects: 2,
        totalBytes: sampleBytes.byteLength * 2,
        unreferencedLocalFiles: [],
        mismatches: [],
        objects: [
          {
            mediaId: "media-1",
            role: "original",
            filename: "logo.png",
            localRelativePath: "media-uploads/logo.png",
            prefix: "media",
            r2Key: "media/logo.png",
            r2PublicUrl: "https://media.talentwavedigital.com/media/logo.png",
            mimeType: "image/png",
            filesize: sampleBytes.byteLength,
            width: 100,
            height: 100,
            sha256: sha,
          },
          {
            mediaId: "media-1",
            role: "size:thumbnail",
            filename: "logo-400x300.png",
            localRelativePath: "media-uploads/logo.png",
            prefix: "media",
            r2Key: "media/logo-400x300.png",
            r2PublicUrl: "https://media.talentwavedigital.com/media/logo-400x300.png",
            mimeType: "image/png",
            filesize: sampleBytes.byteLength,
            width: 400,
            height: 300,
            sha256: sha,
          },
        ],
      };

      const uploadConfig = validateR2UploadConfig({
        R2_BUCKET: "talentwave-media",
        R2_ENDPOINT: "https://acct123.r2.cloudflarestorage.com",
        R2_ACCESS_KEY_ID: "key_test_123",
        R2_SECRET_ACCESS_KEY: "secret_test_456",
        R2_PUBLIC_URL: "https://media.talentwavedigital.com",
      });

      // Must reject if --execute and --confirm-upload are not both true
      await assert.rejects(
        () =>
          executeR2MediaUpload({
            cmsRoot: tmpDir,
            manifest,
            execute: true,
            confirmUpload: false,
            uploadConfig,
          }),
        /both --execute and --confirm-upload flags are required/
      );

      // Mock S3 client: logo.png already present with matching sha256; logo-400x300.png missing -> uploaded once
      const store = new Map<string, { size: number; sha256?: string; contentType?: string }>();
      store.set("media/logo.png", { size: sampleBytes.byteLength, sha256: sha, contentType: "image/png" });

      const result = await executeR2MediaUpload({
        cmsRoot: tmpDir,
        manifest,
        execute: true,
        confirmUpload: true,
        uploadConfig,
        s3Client: {
          async send(cmd) {
            if (cmd instanceof HeadObjectCommand) {
              const entry = store.get(cmd.input.Key ?? "");
              if (!entry) {
                throw new Error("NotFound");
              }
              return { ContentLength: entry.size, Metadata: { sha256: entry.sha256 ?? "" } };
            }
            if (cmd instanceof PutObjectCommand) {
              const key = cmd.input.Key ?? "";
              const body = cmd.input.Body as Buffer;
              store.set(key, {
                size: body.byteLength,
                sha256: cmd.input.Metadata?.sha256,
                contentType: cmd.input.ContentType,
              });
              return {};
            }
            return {};
          },
        },
      });

      assert.deepEqual(result, {
        uploadedCount: 1,
        skippedCount: 1,
        verifiedCount: 2,
      });

      // Local binary file must remain preserved on disk
      const localBytes = await fs.readFile(path.join(tmpDir, "media-uploads/logo.png"));
      assert.equal(localBytes.byteLength, sampleBytes.byteLength);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
