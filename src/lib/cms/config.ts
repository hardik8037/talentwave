/**
 * Public website CMS integration configuration.
 * Uses unauthenticated public read endpoints only and never stores CMS credentials.
 */

export interface CmsRuntimeConfig {
  enabled: boolean;
  allowStaticFallback: boolean;
  apiBaseUrl: string;
  cmsOrigin: string;
  requestTimeoutMs: number;
}

export class CmsClientError extends Error {
  readonly code: "CONFIG_ERROR" | "NETWORK_ERROR" | "HTTP_ERROR" | "VALIDATION_ERROR";
  readonly status?: number;

  constructor(
    message: string,
    code: CmsClientError["code"],
    status?: number
  ) {
    super(message);
    this.name = "CmsClientError";
    this.code = code;
    this.status = status;
  }
}

function parseBooleanFlag(raw: string | undefined, defaultValue: boolean): boolean {
  if (raw === undefined || raw.trim() === "") {
    return defaultValue;
  }
  const normalized = raw.trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}

function normalizeCmsApiUrl(rawUrl: string | undefined): {
  apiBaseUrl: string;
  cmsOrigin: string;
} {
  const fallbackUrl = "http://localhost:3001/api";
  const candidate = (rawUrl || fallbackUrl).trim().replace(/\/+$/, "");

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new CmsClientError(
      "CMS_API_URL must be a valid HTTP or HTTPS URL.",
      "CONFIG_ERROR"
    );
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new CmsClientError(
      "CMS_API_URL protocol must be http: or https:.",
      "CONFIG_ERROR"
    );
  }

  const pathname = parsed.pathname.replace(/\/+$/, "");
  const apiPathname = pathname.endsWith("/api")
    ? pathname
    : `${pathname}/api`.replace(/\/{2,}/g, "/");

  return {
    apiBaseUrl: `${parsed.origin}${apiPathname}`,
    cmsOrigin: parsed.origin,
  };
}

/**
 * Resolves CMS integration flags strictly at server/build time.
 */
export function isCmsIntegrationEnabled(
  env: Record<string, string | undefined> = process.env
): boolean {
  return parseBooleanFlag(
    env.CMS_INTEGRATION_ENABLED ?? env.NEXT_PUBLIC_CMS_INTEGRATION_ENABLED,
    false
  );
}

/**
 * Returns validated build-time CMS connection settings without exposing any secrets.
 */
export function getCmsConfig(
  env: Record<string, string | undefined> = process.env
): CmsRuntimeConfig {
  const enabled = isCmsIntegrationEnabled(env);
  const allowStaticFallback = parseBooleanFlag(
    env.CMS_ALLOW_STATIC_FALLBACK,
    true
  );
  const { apiBaseUrl, cmsOrigin } = normalizeCmsApiUrl(
    env.CMS_API_URL ?? env.NEXT_PUBLIC_CMS_URL
  );

  const timeoutParsed = Number.parseInt(env.CMS_TIMEOUT_MS ?? "15000", 10);
  const requestTimeoutMs =
    Number.isFinite(timeoutParsed) && timeoutParsed >= 1000 && timeoutParsed <= 60000
      ? timeoutParsed
      : 15000;

  return {
    enabled,
    allowStaticFallback,
    apiBaseUrl,
    cmsOrigin,
    requestTimeoutMs,
  };
}

/**
 * Resolves the public browser-safe CMS origin without leaking build-time internal API URLs or secrets.
 */
export function getPublicCmsOrigin(): string {
  const rawCmsOrigin = (
    process.env.NEXT_PUBLIC_CMS_URL ??
    (process.env.NODE_ENV === "production"
      ? "https://cms.talentwavedigital.com"
      : "http://localhost:3001")
  ).trim();

  const { cmsOrigin } = normalizeCmsApiUrl(rawCmsOrigin);
  return cmsOrigin;
}

/**
 * Resolves the public unauthenticated inquiry submission endpoint for static client forms.
 * Reads only NEXT_PUBLIC_* variables so zero server configuration or secrets enter client bundles.
 */
export function getPublicInquiryEndpoint(overrideUrl?: string): string {
  const explicitEndpoint = (
    overrideUrl ??
    process.env.NEXT_PUBLIC_INQUIRY_API_URL ??
    ""
  ).trim();

  if (explicitEndpoint) {
    try {
      const parsed = new URL(explicitEndpoint);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.toString().replace(/\/+$/, "");
      }
    } catch {
      throw new CmsClientError(
        "NEXT_PUBLIC_INQUIRY_API_URL must be a valid HTTP or HTTPS URL.",
        "CONFIG_ERROR"
      );
    }
  }

  const { apiBaseUrl } = normalizeCmsApiUrl(getPublicCmsOrigin());
  return `${apiBaseUrl}/inquiries`;
}
