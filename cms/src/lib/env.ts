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

const r2SchemaFields = {
  R2_ENABLED: booleanString,
  R2_ACCOUNT_ID: z.string().trim().prefault(""),
  R2_BUCKET: z.string().trim().prefault(""),
  R2_ENDPOINT: z.string().trim().prefault(""),
  R2_ACCESS_KEY_ID: z.string().trim().prefault(""),
  R2_SECRET_ACCESS_KEY: z.string().trim().prefault(""),
  R2_PUBLIC_URL: z.string().trim().prefault(""),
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
    ...r2SchemaFields,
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
        }
      }

      if (data.R2_ENDPOINT && !data.R2_ENDPOINT.startsWith("https://")) {
        ctx.addIssue({
          code: "custom",
          path: ["R2_ENDPOINT"],
          message: "R2_ENDPOINT must be an https:// S3 API endpoint.",
        });
      }

      if (data.R2_PUBLIC_URL && !data.R2_PUBLIC_URL.startsWith("https://")) {
        ctx.addIssue({
          code: "custom",
          path: ["R2_PUBLIC_URL"],
          message: "R2_PUBLIC_URL must be an https:// custom domain URL.",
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
    R2_ENABLED: rawEnv.R2_ENABLED,
    R2_ACCOUNT_ID: rawEnv.R2_ACCOUNT_ID,
    R2_BUCKET: rawEnv.R2_BUCKET,
    R2_ENDPOINT: rawEnv.R2_ENDPOINT,
    R2_ACCESS_KEY_ID: rawEnv.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: rawEnv.R2_SECRET_ACCESS_KEY,
    R2_PUBLIC_URL: rawEnv.R2_PUBLIC_URL,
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
