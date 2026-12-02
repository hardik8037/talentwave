import path from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_ISOLATED_STAGING_DIR =
  "domains/talentwavedigital.com/nextjs-staging-preview";

export const LIVE_WORDPRESS_PUBLIC_HTML_RELATIVE =
  "domains/talentwavedigital.com/public_html";

export const WORDPRESS_MARKER_FILES = [
  "wp-config.php",
  "wp-settings.php",
  "wp-login.php",
  "wp-admin",
  "wp-content",
  "wp-includes",
] as const;

const SAFE_SEGMENT_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,63}$/;
const UNSAFE_CHAR_PATTERN = /[\s\\$`;&|><()'"*?\[\]~{}\x00-\x1F\x7F]/;

const FORBIDDEN_PATH_TOKENS = new Set([
  "public_html",
  "wp-admin",
  "wp-content",
  "wp-includes",
  "wp-json",
  "wp-config",
  "wordpress",
  "live",
  "production",
  "prod",
  "www",
]);

export interface ValidatedStagingPaths {
  stagingRoot: string;
  releasesDir: string;
  currentDir: string;
  rollbackDir: string;
  liveWordPressDir: string;
}

export class StagingTargetValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StagingTargetValidationError";
  }
}

/**
 * Strictly validates that a Hostinger staging deployment target path is an isolated
 * staging directory completely separate from the live WordPress `public_html` root.
 * Fails closed on empty, malformed, traversal, parent, or live-domain paths.
 */
export function validateStagingTargetPath(rawTarget: unknown): ValidatedStagingPaths {
  if (typeof rawTarget !== "string") {
    throw new StagingTargetValidationError(
      "Staging target path must be a non-empty string."
    );
  }

  const trimmed = rawTarget.trim();
  if (!trimmed) {
    throw new StagingTargetValidationError(
      "Staging target path cannot be empty or whitespace."
    );
  }

  if (UNSAFE_CHAR_PATTERN.test(trimmed)) {
    throw new StagingTargetValidationError(
      "Staging target path contains disallowed whitespace or shell characters."
    );
  }

  if (trimmed.startsWith("/") || trimmed.endsWith("/") || trimmed.includes("//")) {
    throw new StagingTargetValidationError(
      "Staging target path must be a normalized relative path without leading, trailing, or duplicate slashes."
    );
  }

  const segments = trimmed.split("/");
  for (const segment of segments) {
    if (!segment || segment === "." || segment === "..") {
      throw new StagingTargetValidationError(
        `Invalid path traversal segment detected in staging target: "${trimmed}".`
      );
    }
    if (!SAFE_SEGMENT_PATTERN.test(segment)) {
      throw new StagingTargetValidationError(
        `Invalid path segment "${segment}" in staging target.`
      );
    }
    const lowerSeg = segment.toLowerCase();
    if (
      FORBIDDEN_PATH_TOKENS.has(lowerSeg) ||
      lowerSeg.includes("public_html") ||
      lowerSeg.startsWith("wp-")
    ) {
      throw new StagingTargetValidationError(
        `Forbidden live/WordPress segment "${segment}" in staging target.`
      );
    }
  }

  const normalized = path.posix.normalize(trimmed);
  if (normalized !== trimmed) {
    throw new StagingTargetValidationError(
      `Staging target path is not normalized cleanly: "${trimmed}".`
    );
  }

  // Must reside strictly beneath domains/talentwavedigital.com/<staging-folder>
  if (
    segments.length < 3 ||
    segments[0] !== "domains" ||
    segments[1] !== "talentwavedigital.com"
  ) {
    throw new StagingTargetValidationError(
      `Staging target must reside under domains/talentwavedigital.com/<staging-folder>, received "${trimmed}".`
    );
  }

  const folderSegment = segments[2].toLowerCase();
  if (!folderSegment.includes("staging") && !folderSegment.includes("preview")) {
    throw new StagingTargetValidationError(
      `Staging folder "${segments[2]}" must explicitly include "staging" or "preview" for isolation.`
    );
  }

  // Disjointness invariant against domains/talentwavedigital.com/public_html using virtual home root
  const virtualHome = "/home/hostinger-user";
  const resolvedTarget = path.posix.resolve(virtualHome, normalized);
  const resolvedLiveWp = path.posix.resolve(
    virtualHome,
    LIVE_WORDPRESS_PUBLIC_HTML_RELATIVE
  );
  const resolvedDomainRoot = path.posix.resolve(
    virtualHome,
    "domains/talentwavedigital.com"
  );

  if (
    resolvedTarget === virtualHome ||
    resolvedTarget === resolvedDomainRoot ||
    resolvedTarget === resolvedLiveWp ||
    resolvedLiveWp.startsWith(`${resolvedTarget}/`) ||
    resolvedTarget.startsWith(`${resolvedLiveWp}/`) ||
    !resolvedTarget.startsWith(`${resolvedDomainRoot}/`)
  ) {
    throw new StagingTargetValidationError(
      `Resolved path "${normalized}" is not safely isolated from WordPress public_html.`
    );
  }

  return {
    stagingRoot: normalized,
    releasesDir: `${normalized}/releases`,
    currentDir: `${normalized}/current`,
    rollbackDir: `${normalized}/rollback`,
    liveWordPressDir: LIVE_WORDPRESS_PUBLIC_HTML_RELATIVE,
  };
}

/**
 * Resolves deployment configuration from workflow variables while remaining disabled by default.
 * Rejects an explicitly provided empty string rather than silently falling back.
 */
export function resolveStagingDeployConfig(options: {
  rawStagingTarget: string | undefined;
  enableHostingerDeploy?: string | undefined;
  enableAutoPublish?: string | undefined;
}): {
  stagingDeployEnabled: boolean;
  autoPublishEnabled: boolean;
  paths: ValidatedStagingPaths;
} {
  const stagingDeployEnabled = options.enableHostingerDeploy === "true";
  const autoPublishEnabled = options.enableAutoPublish === "true";

  // Undefined uses the hardcoded isolated staging directory; an explicitly empty string fails closed.
  const candidate =
    options.rawStagingTarget === undefined
      ? DEFAULT_ISOLATED_STAGING_DIR
      : options.rawStagingTarget;

  const paths = validateStagingTargetPath(candidate);
  return {
    stagingDeployEnabled,
    autoPublishEnabled,
    paths,
  };
}

function runCli() {
  const rawTarget =
    "HOSTINGER_STAGING_TARGET" in process.env
      ? process.env.HOSTINGER_STAGING_TARGET
      : undefined;

  const resolved = resolveStagingDeployConfig({
    rawStagingTarget: rawTarget,
    enableHostingerDeploy: process.env.ENABLE_HOSTINGER_DEPLOY,
    enableAutoPublish: process.env.ENABLE_AUTO_PUBLISH,
  });

  console.log(JSON.stringify(resolved.paths));
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFile) {
  try {
    runCli();
  } catch (err) {
    console.error(
      "Staging target validation failed:",
      err instanceof Error ? err.message : err
    );
    process.exit(1);
  }
}
