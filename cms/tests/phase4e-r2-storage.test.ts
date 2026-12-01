import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { describe, test } from "node:test";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";
import sharp from "sharp";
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
});
