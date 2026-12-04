import path from "node:path";
import { fileURLToPath } from "node:url";

export const EXPECTED_PORTFOLIO_HOME = "/home/u787851678";
export const EXPECTED_PORTFOLIO_DOMAINS_ROOT = "/home/u787851678/domains";
export const EXPECTED_MAIN_SITE_PUBLIC_HTML =
  "/home/u787851678/domains/talentwavedigital.com/public_html";
export const EXPECTED_MAIN_SITE_DOMAIN_DIR =
  "/home/u787851678/domains/talentwavedigital.com";
export const EXPECTED_MAIN_SITE_STAGING_DIR =
  "/home/u787851678/domains/talentwavedigital.com/nextjs-staging-preview";
export const EXPECTED_HOSTINGER_SSH_FINGERPRINT =
  "SHA256:CnxlXgFMF7SAg+lgm9pPtqwe5tfdmPCaF3F1b1wa62U";

const UNSAFE_CHAR_PATTERN = /[\s\\$`;&|><()'"*?\[\]~{}\x00-\x1F\x7F]/;

export const FORBIDDEN_PORTFOLIO_ARTIFACT_ENTRIES = new Set<string>([
  "preview",
  "wordpress-old",
  ".private",
  ".tmb",
  "wp-config.php",
  "wp-settings.php",
  "wp-login.php",
  "wp-admin",
  "wp-content",
  "wp-includes",
  ".env",
  ".env.local",
  ".env.production",
  "cms",
]);

export interface ValidatedPortfolioDeployPaths {
  portfolioTargetAbs: string;
  portfolioTargetRel: string;
  expectedHome: string;
  mainSitePublicHtmlAbs: string;
  mainSiteStagingDirAbs: string;
  pinnedHostFingerprint: string;
}

export class PortfolioTargetValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PortfolioTargetValidationError";
  }
}

/**
 * Strictly validates the Hostinger subdomain deployment path for `work.talentwavedigital.com`.
 * Fails closed when empty, relative, unnormalized, overlapping the main site's `public_html` or
 * staging directory, or containing CMS / WordPress / protected hosting path segments.
 */
export function validatePortfolioTargetPath(
  rawTarget: unknown
): ValidatedPortfolioDeployPaths {
  if (typeof rawTarget !== "string") {
    throw new PortfolioTargetValidationError(
      "HOSTINGER_PORTFOLIO_TARGET must be configured as a verified non-empty absolute path before deploying."
    );
  }

  const trimmed = rawTarget.trim();
  if (!trimmed) {
    throw new PortfolioTargetValidationError(
      "HOSTINGER_PORTFOLIO_TARGET cannot be empty or whitespace."
    );
  }

  if (UNSAFE_CHAR_PATTERN.test(trimmed)) {
    throw new PortfolioTargetValidationError(
      "HOSTINGER_PORTFOLIO_TARGET contains disallowed whitespace or shell characters."
    );
  }

  if (
    !trimmed.startsWith("/") ||
    trimmed.endsWith("/") ||
    trimmed.includes("//")
  ) {
    throw new PortfolioTargetValidationError(
      `Portfolio target path must be a normalized absolute path without trailing or duplicate slashes: "${trimmed}".`
    );
  }

  const normalized = path.posix.normalize(trimmed);
  if (normalized !== trimmed) {
    throw new PortfolioTargetValidationError(
      `Portfolio target path is not cleanly normalized: "${trimmed}".`
    );
  }

  const segments = normalized.split("/").slice(1);
  for (const segment of segments) {
    if (!segment || segment === "." || segment === "..") {
      throw new PortfolioTargetValidationError(
        `Invalid path traversal segment in portfolio target: "${trimmed}".`
      );
    }
    const lower = segment.toLowerCase();
    if (
      lower === "cms" ||
      lower.startsWith("cms.") ||
      lower.includes("payload") ||
      lower.includes("staging") ||
      lower.includes("wordpress") ||
      lower === "preview" ||
      lower === ".private" ||
      lower === ".tmb"
    ) {
      throw new PortfolioTargetValidationError(
        `Disallowed protected or CMS segment "${segment}" in portfolio deployment target.`
      );
    }
  }

  if (
    normalized === "/" ||
    normalized === EXPECTED_PORTFOLIO_HOME ||
    normalized === EXPECTED_PORTFOLIO_DOMAINS_ROOT ||
    normalized === EXPECTED_MAIN_SITE_DOMAIN_DIR ||
    normalized === EXPECTED_MAIN_SITE_PUBLIC_HTML ||
    normalized.startsWith(`${EXPECTED_MAIN_SITE_PUBLIC_HTML}/`) ||
    normalized === EXPECTED_MAIN_SITE_STAGING_DIR ||
    normalized.startsWith(`${EXPECTED_MAIN_SITE_STAGING_DIR}/`)
  ) {
    throw new PortfolioTargetValidationError(
      `Refusing portfolio target "${normalized}": must be completely separate from main site public_html (${EXPECTED_MAIN_SITE_PUBLIC_HTML}) and staging.`
    );
  }

  if (
    !normalized.startsWith(`${EXPECTED_PORTFOLIO_DOMAINS_ROOT}/`) ||
    segments.length < 5
  ) {
    throw new PortfolioTargetValidationError(
      `Portfolio target "${normalized}" must reside inside an isolated subdomain directory under ${EXPECTED_PORTFOLIO_DOMAINS_ROOT}/.`
    );
  }

  const rel = path.posix.relative(EXPECTED_PORTFOLIO_HOME, normalized);

  return {
    portfolioTargetAbs: normalized,
    portfolioTargetRel: rel,
    expectedHome: EXPECTED_PORTFOLIO_HOME,
    mainSitePublicHtmlAbs: EXPECTED_MAIN_SITE_PUBLIC_HTML,
    mainSiteStagingDirAbs: EXPECTED_MAIN_SITE_STAGING_DIR,
    pinnedHostFingerprint: EXPECTED_HOSTINGER_SSH_FINGERPRINT,
  };
}

export function assertNoPortfolioArtifactCollision(
  topLevelEntries: readonly string[]
): void {
  for (const entry of topLevelEntries) {
    if (
      FORBIDDEN_PORTFOLIO_ARTIFACT_ENTRIES.has(entry) ||
      entry.startsWith(".env.")
    ) {
      throw new PortfolioTargetValidationError(
        `Portfolio artifact entry "${entry}" collides with a protected Hostinger, WordPress, or CMS path.`
      );
    }
  }
}

function runCli() {
  const validated = validatePortfolioTargetPath(
    process.env.HOSTINGER_PORTFOLIO_TARGET
  );
  console.log(JSON.stringify(validated));
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFile) {
  try {
    runCli();
  } catch (err) {
    console.error(
      "Portfolio target validation failed:",
      err instanceof Error ? err.message : err
    );
    process.exit(1);
  }
}
