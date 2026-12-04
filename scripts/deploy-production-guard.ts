import path from "node:path";
import { fileURLToPath } from "node:url";

export const EXPECTED_PRODUCTION_HOME = "/home/u787851678";
export const EXPECTED_PRODUCTION_DOMAIN_DIR =
  "/home/u787851678/domains/talentwavedigital.com";
export const EXPECTED_PRODUCTION_PUBLIC_HTML =
  "/home/u787851678/domains/talentwavedigital.com/public_html";
export const EXPECTED_STAGING_DIR_ABS =
  "/home/u787851678/domains/talentwavedigital.com/nextjs-staging-preview";
export const EXPECTED_HOSTINGER_SSH_FINGERPRINT =
  "SHA256:CnxlXgFMF7SAg+lgm9pPtqwe5tfdmPCaF3F1b1wa62U";

export const PROTECTED_PRODUCTION_DIRS = [
  "preview",
  "wordpress-old",
  ".private",
  ".tmb",
] as const;

export const PROTECTED_RSYNC_EXCLUDES = PROTECTED_PRODUCTION_DIRS.map(
  (dir) => `/${dir}/`
);

const UNSAFE_CHAR_PATTERN = /[\s\\$`;&|><()'"*?\[\]~{}\x00-\x1F\x7F]/;

export interface ValidatedProductionPaths {
  productionTargetAbs: string;
  productionTargetRel: string;
  expectedHome: string;
  expectedDomainDir: string;
  stagingDirAbs: string;
  pinnedHostFingerprint: string;
  protectedDirs: readonly string[];
  rsyncExcludes: readonly string[];
}

export class ProductionTargetValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProductionTargetValidationError";
  }
}

/**
 * Strictly validates the Hostinger production deployment target against the
 * exact expected `public_html` destination. Fails closed on empty, relative,
 * unnormalized, traversal, staging, CMS, parent, or unexpected paths.
 */
export function validateProductionTargetPath(
  rawTarget: unknown
): ValidatedProductionPaths {
  if (typeof rawTarget !== "string") {
    throw new ProductionTargetValidationError(
      "Production target path must be a non-empty string."
    );
  }

  const trimmed = rawTarget.trim();
  if (!trimmed) {
    throw new ProductionTargetValidationError(
      "Production target path cannot be empty or whitespace."
    );
  }

  if (UNSAFE_CHAR_PATTERN.test(trimmed)) {
    throw new ProductionTargetValidationError(
      "Production target path contains disallowed whitespace or shell characters."
    );
  }

  if (
    !trimmed.startsWith("/") ||
    trimmed.endsWith("/") ||
    trimmed.includes("//")
  ) {
    throw new ProductionTargetValidationError(
      `Production target path must be a normalized absolute path without trailing or duplicate slashes: "${trimmed}".`
    );
  }

  const segments = trimmed.split("/").slice(1);
  for (const segment of segments) {
    if (!segment || segment === "." || segment === "..") {
      throw new ProductionTargetValidationError(
        `Invalid path traversal segment in production target: "${trimmed}".`
      );
    }
    const lower = segment.toLowerCase();
    if (
      lower === "cms" ||
      lower.startsWith("cms.") ||
      lower.includes("payload") ||
      lower.includes("staging") ||
      lower.includes("wordpress") ||
      lower === "preview"
    ) {
      throw new ProductionTargetValidationError(
        `Disallowed non-production segment "${segment}" in production target.`
      );
    }
  }

  const normalized = path.posix.normalize(trimmed);
  if (normalized !== trimmed) {
    throw new ProductionTargetValidationError(
      `Production target path is not cleanly normalized: "${trimmed}".`
    );
  }

  if (
    normalized === "/" ||
    normalized === EXPECTED_PRODUCTION_HOME ||
    normalized === EXPECTED_PRODUCTION_DOMAIN_DIR ||
    normalized === EXPECTED_STAGING_DIR_ABS ||
    normalized.startsWith(`${EXPECTED_STAGING_DIR_ABS}/`) ||
    normalized.startsWith(`${EXPECTED_PRODUCTION_PUBLIC_HTML}/`)
  ) {
    throw new ProductionTargetValidationError(
      `Production target "${normalized}" must point strictly to ${EXPECTED_PRODUCTION_PUBLIC_HTML}.`
    );
  }

  if (normalized !== EXPECTED_PRODUCTION_PUBLIC_HTML) {
    throw new ProductionTargetValidationError(
      `Production target mismatch: expected "${EXPECTED_PRODUCTION_PUBLIC_HTML}", received "${normalized}".`
    );
  }

  return {
    productionTargetAbs: EXPECTED_PRODUCTION_PUBLIC_HTML,
    productionTargetRel: "domains/talentwavedigital.com/public_html",
    expectedHome: EXPECTED_PRODUCTION_HOME,
    expectedDomainDir: EXPECTED_PRODUCTION_DOMAIN_DIR,
    stagingDirAbs: EXPECTED_STAGING_DIR_ABS,
    pinnedHostFingerprint: EXPECTED_HOSTINGER_SSH_FINGERPRINT,
    protectedDirs: PROTECTED_PRODUCTION_DIRS,
    rsyncExcludes: PROTECTED_RSYNC_EXCLUDES,
  };
}

/**
 * Validates that an exported `out/` directory will not introduce protected
 * hosting directories or WordPress/environment artifacts into `public_html`.
 */
export function assertNoProtectedCollisionInArtifact(
  topLevelEntries: readonly string[]
): void {
  const forbiddenArtifactEntries = new Set<string>([
    ...PROTECTED_PRODUCTION_DIRS,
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

  for (const entry of topLevelEntries) {
    if (forbiddenArtifactEntries.has(entry) || entry.startsWith(".env.")) {
      throw new ProductionTargetValidationError(
        `Artifact top-level entry "${entry}" collides with a protected Hostinger, WordPress, or CMS path.`
      );
    }
  }
}

function runCli() {
  const rawTarget =
    "HOSTINGER_PRODUCTION_TARGET" in process.env
      ? process.env.HOSTINGER_PRODUCTION_TARGET
      : EXPECTED_PRODUCTION_PUBLIC_HTML;

  const validated = validateProductionTargetPath(rawTarget);
  console.log(JSON.stringify(validated));
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFile) {
  try {
    runCli();
  } catch (err) {
    console.error(
      "Production target validation failed:",
      err instanceof Error ? err.message : err
    );
    process.exit(1);
  }
}
