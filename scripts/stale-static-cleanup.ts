import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROTECTED_PRODUCTION_DIRS } from "./deploy-production-guard";

export interface StaticBuildManifestFileEntry {
  path: string;
  size?: number;
  sha256?: string;
}

export interface StaticBuildManifest {
  generatedAt?: string;
  totalFiles?: number;
  totalBytes?: number;
  files: StaticBuildManifestFileEntry[];
}

export const PROTECTED_HOSTING_DIRS = [
  ...PROTECTED_PRODUCTION_DIRS,
  "cms",
  "wp-admin",
  "wp-content",
  "wp-includes",
  "_next",
  ".well-known",
  ".git",
  "cgi-bin",
] as const;

const PROTECTED_HOSTING_DIRS_SET = new Set<string>(
  PROTECTED_HOSTING_DIRS.map((d) => d.toLowerCase())
);

export const PROTECTED_ROOT_OR_CONFIG_FILES = new Set<string>([
  "index.html",
  "404.html",
  ".htaccess",
  ".htpasswd",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  ".env",
  ".user.ini",
  "php.ini",
  "web.config",
  "wp-config.php",
  "wp-login.php",
  "wp-settings.php",
  "favicon.ico",
  "icon.png",
  "apple-icon.png",
]);

const UNSAFE_PATH_CHARS = /[\x00-\x1F\x7F\\$`;&|><()'"*?~{}]/;
const SAFE_DELETABLE_HTML_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._/-]*\.html$/;

export class StaleCleanupValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StaleCleanupValidationError";
  }
}

export interface StaleHtmlCleanupPlan {
  generatedAt: string;
  dryRun: boolean;
  status: "ready" | "skipped-missing-manifest";
  previousManifestPath: string | null;
  nextManifestPath: string | null;
  staleHtmlFiles: string[];
  rejectedProtectedFiles: string[];
  ignoredNonHtmlFiles: string[];
  protectedDirs: readonly string[];
}

export interface ExecuteStaleCleanupResult {
  dryRun: boolean;
  status: StaleHtmlCleanupPlan["status"] | "executed";
  deletedFiles: string[];
  skippedMissingFiles: string[];
  plan: StaleHtmlCleanupPlan;
}

/**
 * Validates and normalizes a manifest-relative POSIX path, failing closed on any
 * path traversal, absolute path, backslash, control char, or empty segment.
 */
export function normalizeSafeManifestRelativePath(rawPath: unknown): string {
  if (typeof rawPath !== "string") {
    throw new StaleCleanupValidationError("Manifest entry path must be a string.");
  }

  const trimmed = rawPath.trim();
  if (!trimmed) {
    throw new StaleCleanupValidationError("Manifest entry path cannot be empty.");
  }

  if (UNSAFE_PATH_CHARS.test(trimmed)) {
    throw new StaleCleanupValidationError(
      `Disallowed unsafe characters in manifest path: "${trimmed}".`
    );
  }

  if (
    trimmed.startsWith("/") ||
    trimmed.endsWith("/") ||
    trimmed.includes("//") ||
    trimmed.includes("\\")
  ) {
    throw new StaleCleanupValidationError(
      `Manifest path must be a normalized relative POSIX path: "${trimmed}".`
    );
  }

  const segments = trimmed.split("/");
  for (const segment of segments) {
    if (!segment || segment === "." || segment === "..") {
      throw new StaleCleanupValidationError(
        `Invalid path traversal segment in manifest path: "${trimmed}".`
      );
    }
  }

  const normalized = path.posix.normalize(trimmed);
  if (
    normalized !== trimmed ||
    normalized.startsWith("..") ||
    normalized.startsWith("/")
  ) {
    throw new StaleCleanupValidationError(
      `Manifest path failed normalization invariant: "${trimmed}".`
    );
  }

  return normalized;
}

/**
 * Checks whether a normalized relative path targets any protected directory or hosting config file.
 */
export function isProtectedRelativePath(normalizedRelPath: string): boolean {
  const segments = normalizedRelPath.split("/");
  const lowerSegments = segments.map((s) => s.toLowerCase());

  for (const seg of lowerSegments.slice(0, -1)) {
    if (
      PROTECTED_HOSTING_DIRS_SET.has(seg) ||
      seg.startsWith("wp-") ||
      seg.startsWith(".env") ||
      seg.includes("wordpress")
    ) {
      return true;
    }
  }

  const leaf = lowerSegments[lowerSegments.length - 1] ?? "";
  if (
    PROTECTED_HOSTING_DIRS_SET.has(leaf) ||
    leaf.startsWith("wp-") ||
    leaf.startsWith(".env") ||
    leaf.startsWith(".ht")
  ) {
    return true;
  }

  if (segments.length === 1 && PROTECTED_ROOT_OR_CONFIG_FILES.has(leaf)) {
    return true;
  }

  if (leaf === ".htaccess" || leaf === "wp-config.php") {
    return true;
  }

  return false;
}

/**
 * Returns true strictly for safe, non-protected stale `.html` files (including nested route HTML).
 */
export function isEligibleStaleHtmlFile(normalizedRelPath: string): boolean {
  if (isProtectedRelativePath(normalizedRelPath)) {
    return false;
  }
  return SAFE_DELETABLE_HTML_PATTERN.test(normalizedRelPath);
}

async function readManifestIfExists(
  manifestPath: string
): Promise<StaticBuildManifest | null> {
  try {
    const raw = await fs.readFile(manifestPath, "utf8");
    const parsed = JSON.parse(raw) as StaticBuildManifest;
    if (!parsed || !Array.isArray(parsed.files)) {
      throw new StaleCleanupValidationError(
        `Invalid build manifest format at "${manifestPath}": expected files array.`
      );
    }
    return parsed;
  } catch (err) {
    if (
      err instanceof Error &&
      "code" in err &&
      (err as { code?: string }).code === "ENOENT"
    ) {
      return null;
    }
    throw err;
  }
}

/**
 * Compares the previously deployed manifest with the new build manifest and produces
 * a dry-run deletion plan containing ONLY stale CMS-generated `.html` files.
 */
export async function computeStaleStaticHtmlCleanupPlan(options: {
  previousManifest?: StaticBuildManifest | null;
  nextManifest?: StaticBuildManifest | null;
  previousManifestPath?: string;
  nextManifestPath?: string;
  planOutputPath?: string;
}): Promise<StaleHtmlCleanupPlan> {
  let prevManifest: StaticBuildManifest | null | undefined = options.previousManifest;
  if (prevManifest === undefined && options.previousManifestPath) {
    prevManifest = await readManifestIfExists(options.previousManifestPath);
  }

  let nextManifest: StaticBuildManifest | null | undefined = options.nextManifest;
  if (nextManifest === undefined && options.nextManifestPath) {
    nextManifest = await readManifestIfExists(options.nextManifestPath);
  }

  if (!prevManifest) {
    const skippedPlan: StaleHtmlCleanupPlan = {
      generatedAt: new Date().toISOString(),
      dryRun: true,
      status: "skipped-missing-manifest",
      previousManifestPath: options.previousManifestPath ?? null,
      nextManifestPath: options.nextManifestPath ?? null,
      staleHtmlFiles: [],
      rejectedProtectedFiles: [],
      ignoredNonHtmlFiles: [],
      protectedDirs: PROTECTED_HOSTING_DIRS,
    };
    if (options.planOutputPath) {
      await fs.writeFile(
        options.planOutputPath,
        `${JSON.stringify(skippedPlan, null, 2)}\n`,
        "utf8"
      );
    }
    return skippedPlan;
  }

  if (!nextManifest) {
    throw new StaleCleanupValidationError(
      `Next build manifest is missing or unreadable: ${options.nextManifestPath ?? "(in-memory)"}.`
    );
  }

  const prevPaths = new Set(
    prevManifest.files.map((entry) => normalizeSafeManifestRelativePath(entry.path))
  );
  const nextPaths = new Set(
    nextManifest.files.map((entry) => normalizeSafeManifestRelativePath(entry.path))
  );

  const staleHtmlFiles: string[] = [];
  const rejectedProtectedFiles: string[] = [];
  const ignoredNonHtmlFiles: string[] = [];

  for (const candidate of [...prevPaths].sort()) {
    if (nextPaths.has(candidate)) {
      continue;
    }
    if (isProtectedRelativePath(candidate)) {
      rejectedProtectedFiles.push(candidate);
      continue;
    }
    if (!isEligibleStaleHtmlFile(candidate)) {
      ignoredNonHtmlFiles.push(candidate);
      continue;
    }
    staleHtmlFiles.push(candidate);
  }

  const plan: StaleHtmlCleanupPlan = {
    generatedAt: new Date().toISOString(),
    dryRun: true,
    status: "ready",
    previousManifestPath: options.previousManifestPath ?? null,
    nextManifestPath: options.nextManifestPath ?? null,
    staleHtmlFiles,
    rejectedProtectedFiles,
    ignoredNonHtmlFiles,
    protectedDirs: PROTECTED_HOSTING_DIRS,
  };

  if (options.planOutputPath) {
    await fs.writeFile(
      options.planOutputPath,
      `${JSON.stringify(plan, null, 2)}\n`,
      "utf8"
    );
  }

  return plan;
}

/**
 * Safely executes or dry-runs stale `.html` deletion strictly inside `targetDir`.
 * Refuses path escapes, symlinks, non-HTML assets, and any protected hosting path.
 */
export async function executeStaleStaticHtmlCleanup(options: {
  targetDir: string;
  plan: StaleHtmlCleanupPlan;
  dryRun?: boolean;
  confirmExecute?: boolean;
}): Promise<ExecuteStaleCleanupResult> {
  const dryRun = options.dryRun !== false || options.confirmExecute !== true;

  if (options.plan.status !== "ready" || dryRun) {
    return {
      dryRun: true,
      status: options.plan.status,
      deletedFiles: [],
      skippedMissingFiles: [],
      plan: options.plan,
    };
  }

  const resolvedTargetDir = path.resolve(options.targetDir);
  const deletedFiles: string[] = [];
  const skippedMissingFiles: string[] = [];

  for (const rawRel of options.plan.staleHtmlFiles) {
    const safeRel = normalizeSafeManifestRelativePath(rawRel);
    if (!isEligibleStaleHtmlFile(safeRel)) {
      throw new StaleCleanupValidationError(
        `Refusing to delete ineligible or protected path: "${safeRel}".`
      );
    }

    const absTargetFile = path.resolve(resolvedTargetDir, safeRel);
    if (
      absTargetFile === resolvedTargetDir ||
      !absTargetFile.startsWith(`${resolvedTargetDir}${path.sep}`)
    ) {
      throw new StaleCleanupValidationError(
        `Path containment check failed for "${safeRel}".`
      );
    }

    let stat;
    try {
      stat = await fs.lstat(absTargetFile);
    } catch (err) {
      if (
        err instanceof Error &&
        "code" in err &&
        (err as { code?: string }).code === "ENOENT"
      ) {
        skippedMissingFiles.push(safeRel);
        continue;
      }
      throw err;
    }

    if (stat.isSymbolicLink() || !stat.isFile()) {
      throw new StaleCleanupValidationError(
        `Refusing to delete non-regular file or symlink: "${safeRel}".`
      );
    }

    await fs.unlink(absTargetFile);
    deletedFiles.push(safeRel);
  }

  return {
    dryRun: false,
    status: "executed",
    deletedFiles,
    skippedMissingFiles,
    plan: { ...options.plan, dryRun: false },
  };
}

function parseCliArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return undefined;
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  (async () => {
    const previousManifestPath =
      parseCliArg("--prev") ??
      path.resolve(process.cwd(), ".previous-deployed-manifest.json");
    const nextManifestPath =
      parseCliArg("--next") ?? path.resolve(process.cwd(), "build-manifest.json");
    const planOutputPath =
      parseCliArg("--plan-out") ??
      path.resolve(process.cwd(), "stale-html-cleanup-plan.json");

    const plan = await computeStaleStaticHtmlCleanupPlan({
      previousManifestPath,
      nextManifestPath,
      planOutputPath,
    });
    console.log(JSON.stringify(plan, null, 2));
  })().catch((err) => {
    console.error(
      "Stale static cleanup planner failed:",
      err instanceof Error ? err.message : err
    );
    process.exit(1);
  });
}
