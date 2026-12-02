import { z } from "zod";

const booleanString = z
  .enum(["true", "false"])
  .prefault("false")
  .transform((value) => value === "true");

const postgresUrlSchema = z
  .string()
  .trim()
  .min(1, "PAYLOAD_DATABASE_URL is required.")
  .refine(
    (value) =>
      value.startsWith("postgresql://") || value.startsWith("postgres://"),
    "PAYLOAD_DATABASE_URL must be a valid PostgreSQL connection URI."
  );

const PLACEHOLDER_VALUE_PATTERN = /(REPLACE_WITH|^placeholder$|example\.r2\.cloudflarestorage\.com)/i;

function isValidHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

const r2SchemaFields = {
  R2_ENABLED: booleanString,
  R2_ACCOUNT_ID: z.string().trim().prefault(""),
  R2_BUCKET: z.string().trim().prefault(""),
  R2_ENDPOINT: z.string().trim().prefault(""),
  R2_ACCESS_KEY_ID: z.string().trim().prefault(""),
  R2_SECRET_ACCESS_KEY: z.string().trim().prefault(""),
  R2_PUBLIC_URL: z.string().trim().prefault(""),
};

const publishDispatchFields = {
  GITHUB_DEPLOY_DISPATCH_ENABLED: booleanString,
  GITHUB_DEPLOY_REPO: z.string().trim().prefault(""),
  GITHUB_DEPLOY_PAT: z.string().trim().prefault(""),
};

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .prefault("development"),
    NEXT_PUBLIC_CMS_URL: z
      .string()
      .trim()
      .pipe(z.url("NEXT_PUBLIC_CMS_URL must be a valid HTTP(S) URL."))
      .prefault("http://localhost:3001"),
    NEXT_PUBLIC_SITE_URL: z
      .string()
      .trim()
      .pipe(z.url("NEXT_PUBLIC_SITE_URL must be a valid HTTP(S) URL."))
      .prefault("http://localhost:3000"),
    PAYLOAD_DATABASE_URL: postgresUrlSchema,
    PAYLOAD_DB_PUSH: booleanString,
    PAYLOAD_SECRET: z
      .string()
      .trim()
      .min(32, "PAYLOAD_SECRET must be at least 32 characters.")
      .refine(
        (value) => !value.includes("REPLACE_WITH"),
        "PAYLOAD_SECRET must not use a placeholder value."
      ),
    TRUSTED_PROXY_HOPS: z.coerce.number().int().min(0).max(5).prefault(1),
    TRUST_CLOUDFLARE_HEADERS: booleanString,
    ...r2SchemaFields,
    ...publishDispatchFields,
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === "production" && data.PAYLOAD_DB_PUSH) {
      ctx.addIssue({
        code: "custom",
        path: ["PAYLOAD_DB_PUSH"],
        message:
          "PAYLOAD_DB_PUSH must remain false in production. Use versioned Payload migrations.",
      });
    }

    if (data.R2_ENABLED) {
      const requiredR2Keys = [
        "R2_BUCKET",
        "R2_ENDPOINT",
        "R2_ACCESS_KEY_ID",
        "R2_SECRET_ACCESS_KEY",
        "R2_PUBLIC_URL",
      ] as const;

      for (const key of requiredR2Keys) {
        if (!data[key]) {
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: `${key} is required when R2_ENABLED="true".`,
          });
        } else if (PLACEHOLDER_VALUE_PATTERN.test(data[key])) {
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: `${key} must not use a placeholder value when R2_ENABLED="true".`,
          });
        }
      }

      if (data.R2_ENDPOINT && !isValidHttpsUrl(data.R2_ENDPOINT)) {
        ctx.addIssue({
          code: "custom",
          path: ["R2_ENDPOINT"],
          message: "R2_ENDPOINT must be a valid https:// S3 API endpoint.",
        });
      }

      if (data.R2_PUBLIC_URL && !isValidHttpsUrl(data.R2_PUBLIC_URL)) {
        ctx.addIssue({
          code: "custom",
          path: ["R2_PUBLIC_URL"],
          message: "R2_PUBLIC_URL must be a valid https:// custom domain URL.",
        });
      }
    }
  });

export type CmsEnv = z.infer<typeof envSchema>;

let cachedEnv: CmsEnv | null = null;

/**
 * Validates an explicit environment object against the CMS Zod v4 schema.
 */
export function parseEnv(rawEnv: NodeJS.ProcessEnv | Record<string, string | undefined>): CmsEnv {
  const parsed = envSchema.safeParse({
    NODE_ENV: rawEnv.NODE_ENV,
    NEXT_PUBLIC_CMS_URL: rawEnv.NEXT_PUBLIC_CMS_URL,
    NEXT_PUBLIC_SITE_URL: rawEnv.NEXT_PUBLIC_SITE_URL,
    PAYLOAD_DATABASE_URL: rawEnv.PAYLOAD_DATABASE_URL,
    PAYLOAD_DB_PUSH: rawEnv.PAYLOAD_DB_PUSH,
    PAYLOAD_SECRET: rawEnv.PAYLOAD_SECRET,
    TRUSTED_PROXY_HOPS: rawEnv.TRUSTED_PROXY_HOPS,
    TRUST_CLOUDFLARE_HEADERS: rawEnv.TRUST_CLOUDFLARE_HEADERS,
    R2_ENABLED: rawEnv.R2_ENABLED,
    R2_ACCOUNT_ID: rawEnv.R2_ACCOUNT_ID,
    R2_BUCKET: rawEnv.R2_BUCKET,
    R2_ENDPOINT: rawEnv.R2_ENDPOINT,
    R2_ACCESS_KEY_ID: rawEnv.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: rawEnv.R2_SECRET_ACCESS_KEY,
    R2_PUBLIC_URL: rawEnv.R2_PUBLIC_URL,
    GITHUB_DEPLOY_DISPATCH_ENABLED: rawEnv.GITHUB_DEPLOY_DISPATCH_ENABLED,
    GITHUB_DEPLOY_REPO: rawEnv.GITHUB_DEPLOY_REPO,
    GITHUB_DEPLOY_PAT: rawEnv.GITHUB_DEPLOY_PAT,
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `- ${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid Talentwave CMS environment configuration:\n${details}`);
  }

  return parsed.data;
}

/**
 * Validates and memoizes CMS environment variables.
 * Fails fast on missing or unsafe production configuration.
 */
export function getEnv(): CmsEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  cachedEnv = parseEnv(process.env);
  return cachedEnv;
}

/**
 * Returns strict non-wildcard CORS & CSRF origins. Localhost origins are included only outside production.
 */
export function resolveCorsOrigins(env: CmsEnv): string[] {
  const origins = new Set<string>();

  const addOrigin = (rawUrl: string) => {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        origins.add(parsed.origin);
      }
    } catch {
      // Ignore unparseable URL
    }
  };

  addOrigin(env.NEXT_PUBLIC_CMS_URL);
  addOrigin(env.NEXT_PUBLIC_SITE_URL);

  if (env.NEXT_PUBLIC_SITE_URL.startsWith("https://talentwavedigital.com")) {
    origins.add("https://talentwavedigital.com");
    origins.add("https://www.talentwavedigital.com");
  }

  if (env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://127.0.0.1:3000");
    origins.add("http://localhost:3001");
    origins.add("http://127.0.0.1:3001");
  }

  return [...origins].filter((origin) => origin !== "*");
}
