export interface PortfolioCmsConfig {
  enabled: boolean;
  cmsOrigin: string;
  portfolioSiteUrl: string;
  mainSiteUrl: string;
  timeoutMs: number;
  allowStaticFallback: boolean;
}

function normalizeOrigin(raw: string | undefined, fallback: string): string {
  const candidate = (raw ?? "").trim() || fallback;
  try {
    return new URL(candidate).origin;
  } catch {
    return new URL(fallback).origin;
  }
}

export function getPortfolioCmsConfig(
  rawEnv: Record<string, string | undefined> = process.env
): PortfolioCmsConfig {
  const enabledFlag = (rawEnv.CMS_INTEGRATION_ENABLED ?? "").trim().toLowerCase();
  const cmsUrlRaw = (rawEnv.CMS_API_URL ?? rawEnv.NEXT_PUBLIC_CMS_URL ?? "").trim();

  const enabled =
    enabledFlag === "true"
      ? true
      : enabledFlag === "false"
        ? false
        : Boolean(cmsUrlRaw);

  const allowFallbackFlag = (rawEnv.CMS_ALLOW_STATIC_FALLBACK ?? "")
    .trim()
    .toLowerCase();
  const allowStaticFallback =
    allowFallbackFlag === "true"
      ? true
      : allowFallbackFlag === "false"
        ? false
        : !enabled;

  const parsedTimeout = Number(rawEnv.CMS_FETCH_TIMEOUT_MS ?? "10000");
  const timeoutMs =
    Number.isFinite(parsedTimeout) && parsedTimeout >= 1000 && parsedTimeout <= 60000
      ? Math.round(parsedTimeout)
      : 10000;

  return {
    enabled,
    cmsOrigin: normalizeOrigin(cmsUrlRaw, "http://localhost:3001"),
    portfolioSiteUrl: normalizeOrigin(
      rawEnv.NEXT_PUBLIC_PORTFOLIO_SITE_URL,
      "https://work.talentwavedigital.com"
    ),
    mainSiteUrl: normalizeOrigin(
      rawEnv.NEXT_PUBLIC_MAIN_SITE_URL,
      "https://talentwavedigital.com"
    ),
    timeoutMs,
    allowStaticFallback,
  };
}
