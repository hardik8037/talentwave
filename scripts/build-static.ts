import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  EMPTY_DYNAMIC_SENTINEL,
  getBlogCatalogFromSource,
  getCmsConfig,
  getPagesCatalogFromSource,
  getPublicInquiryEndpoint,
  getServicesCatalogFromSource,
  getSiteConfigFromSource,
  isPublishableDynamicCmsPage,
  type CmsRuntimeConfig,
  type FetchLike,
} from "../src/lib/cms";
import {
  syncCmsMediaToPublic,
  type MirroredMediaManifest,
} from "../src/lib/cms/media-mirror";
import { validateJsonLdObject } from "../src/lib/seo/jsonld";

export interface BuildReport {
  status: "passed";
  builtAt: string;
  mode: "cms-strict" | "cms-with-fallback" | "static-fallback";
  cmsOrigin: string;
  inquiryEndpoint: string;
  allowStaticFallback: boolean;
  cmsReachable: boolean;
  mediaSyncedCount: number;
  mediaReusedCount: number;
  mediaVerifiedOnDiskCount: number;
  publishedServicesCount: number;
  publishedArticlesCount: number;
  totalHtmlFiles: number;
  jsonLdScriptsValidated: number;
  checkedInternalLinksCount: number;
  outDir: string;
  manifestPath: string;
  durationMs: number;
}

export interface BuildManifestEntry {
  path: string;
  size: number;
  sha256: string;
}

export interface BuildManifest {
  generatedAt: string;
  totalFiles: number;
  totalBytes: number;
  files: BuildManifestEntry[];
}

export interface OutValidationOptions {
  outDir: string;
  expectedServiceSlugs: string[];
  expectedArticleSlugs: string[];
  expectedDynamicPageSlugs?: string[];
  forbiddenDraftSlugs?: string[];
  forbiddenDeletedPageSlugs?: string[];
  forbiddenPatterns?: RegExp[];
  requireOrganizationWebSiteOnHome?: boolean;
  requireLlmsAndCrawlerPolicy?: boolean;
}

export interface OutValidationSummary {
  totalHtmlFiles: number;
  jsonLdScriptsValidated: number;
  checkedMediaRefsCount: number;
  checkedInternalLinksCount: number;
}

const DEFAULT_FORBIDDEN_PATTERNS: RegExp[] = [
  /PAYLOAD_SECRET/i,
  /PAYLOAD_DATABASE_URL/i,
  /postgresql:\/\//i,
  /talentwave_payload/i,
  /127\.0\.0\.1:5432/,
  /\/api\/contact\b/,
];

async function pathExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function walkFiles(dir: string): Promise<string[]> {
  const results: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(fullPath)));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Probes the CMS `/api/health` endpoint cleanly without exposing secrets.
 */
export async function probeCmsHealth(
  config: CmsRuntimeConfig,
  fetchFn: FetchLike = fetch
): Promise<{ ok: boolean; status?: number; reason?: string }> {
  const healthUrl = `${config.apiBaseUrl}/health`;
  try {
    const res = await fetchFn(healthUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(config.requestTimeoutMs),
    });
    if (!res.ok) {
      return { ok: false, status: res.status, reason: `HTTP ${res.status}` };
    }
    return { ok: true, status: res.status };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : "Network request failed",
    };
  }
}

/**
 * Validates that every entry in the local mirrored CMS media manifest exists on disk and matches SHA-256.
 */
export async function verifyMirroredMediaOnDisk(
  projectRoot: string
): Promise<number> {
  const manifestPath = path.join(
    projectRoot,
    "src/lib/cms/media-manifest.json"
  );
  const raw = await fs.readFile(manifestPath, "utf8");
  const manifest = JSON.parse(raw) as MirroredMediaManifest;
  const entries = Object.values(manifest.entries || {});

  for (const entry of entries) {
    const rel = entry.localPath.replace(/^\/+/, "");
    const absPath = path.resolve(projectRoot, "public", rel);
    const bytes = await fs.readFile(absPath);
    if (bytes.byteLength === 0) {
      throw new Error(`Mirrored CMS media file is empty: ${entry.localPath}`);
    }
    const digest = crypto.createHash("sha256").update(bytes).digest("hex");
    if (entry.sha256 && digest !== entry.sha256) {
      throw new Error(
        `Mirrored CMS media SHA-256 mismatch on disk: ${entry.localPath}`
      );
    }
  }

  return entries.length;
}

function extractJsonLdBlocks(html: string): string[] {
  const blocks: string[] = [];
  const regex =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    if (match[1]?.trim()) {
      blocks.push(match[1].trim());
    }
  }
  return blocks;
}

async function resolveInternalHref(outDir: string, rawHref: string): Promise<boolean> {
  const cleanHref = rawHref.split("#")[0]?.split("?")[0]?.trim() ?? "";
  if (!cleanHref || cleanHref === "/") {
    return pathExists(path.join(outDir, "index.html"));
  }
  const rel = cleanHref.replace(/^\/+/, "").replace(/\/+$/, "");
  if (!rel || rel.startsWith("_next/")) {
    return true;
  }
  if (await pathExists(path.join(outDir, rel))) {
    return true;
  }
  if (await pathExists(path.join(outDir, `${rel}.html`))) {
    return true;
  }
  if (await pathExists(path.join(outDir, rel, "index.html"))) {
    return true;
  }
  return false;
}

/**
 * Validates exported `out/` routes, internal links, mirrored assets, metadata, JSON-LD,
 * sitemap/robots, and secret/leakage hygiene.
 */
export async function validateOutDirectory(
  options: OutValidationOptions
): Promise<OutValidationSummary> {
  const {
    outDir,
    expectedServiceSlugs,
    expectedArticleSlugs,
    expectedDynamicPageSlugs = [],
  } = options;
  const forbiddenPatterns =
    options.forbiddenPatterns ?? DEFAULT_FORBIDDEN_PATTERNS;

  const requiredFiles = [
    "index.html",
    "404.html",
    "about.html",
    "services.html",
    "blog.html",
    "contact.html",
    "privacy-policy.html",
    "terms.html",
    "sitemap.xml",
    "robots.txt",
    ".htaccess",
    ...expectedDynamicPageSlugs.map((slug) => `${slug}.html`),
    ...expectedServiceSlugs.map((slug) => `services/${slug}.html`),
    ...expectedArticleSlugs.map((slug) => `blog/${slug}.html`),
  ];

  for (const rel of requiredFiles) {
    const abs = path.join(outDir, rel);
    if (!(await pathExists(abs))) {
      throw new Error(`Missing required static export artifact: out/${rel}`);
    }
  }

  if (await pathExists(path.join(outDir, "api"))) {
    throw new Error("Dynamic /api directory unexpectedly present inside out/.");
  }

  for (const deletedSlug of options.forbiddenDeletedPageSlugs ?? []) {
    if (
      (await pathExists(path.join(outDir, `${deletedSlug}.html`))) ||
      (await pathExists(path.join(outDir, deletedSlug, "index.html")))
    ) {
      throw new Error(`Deleted page leaked into static export: ${deletedSlug}`);
    }
  }

  for (const draftSlug of options.forbiddenDraftSlugs ?? [
    "internal-market-architecture-draft-only",
  ]) {
    if (await pathExists(path.join(outDir, "blog", `${draftSlug}.html`))) {
      throw new Error(`Draft article leaked into static export: ${draftSlug}`);
    }
  }

  const sitemapXml = await fs.readFile(path.join(outDir, "sitemap.xml"), "utf8");
  for (const slug of expectedServiceSlugs) {
    const expectedUrl = `https://talentwavedigital.com/services/${slug}`;
    if (!sitemapXml.includes(expectedUrl)) {
      throw new Error(`sitemap.xml missing published service URL: ${expectedUrl}`);
    }
  }
  for (const slug of expectedArticleSlugs) {
    const expectedUrl = `https://talentwavedigital.com/blog/${slug}`;
    if (!sitemapXml.includes(expectedUrl)) {
      throw new Error(`sitemap.xml missing published article URL: ${expectedUrl}`);
    }
  }
  for (const slug of expectedDynamicPageSlugs) {
    const expectedUrl = `https://talentwavedigital.com/${slug}`;
    if (!sitemapXml.includes(expectedUrl)) {
      throw new Error(`sitemap.xml missing published page URL: ${expectedUrl}`);
    }
  }
  const llmsTxt = (await pathExists(path.join(outDir, "llms.txt")))
    ? await fs.readFile(path.join(outDir, "llms.txt"), "utf8")
    : "";
  for (const deletedSlug of options.forbiddenDeletedPageSlugs ?? []) {
    const deletedUrl = `https://talentwavedigital.com/${deletedSlug}`;
    if (sitemapXml.includes(deletedUrl)) {
      throw new Error(`Deleted page URL leaked into sitemap.xml: ${deletedUrl}`);
    }
    if (llmsTxt.includes(deletedUrl)) {
      throw new Error(`Deleted page URL leaked into llms.txt: ${deletedUrl}`);
    }
  }
  if (sitemapXml.includes(EMPTY_DYNAMIC_SENTINEL)) {
    throw new Error(`Empty dynamic page sentinel leaked into sitemap.xml.`);
  }
  if (sitemapXml.includes("/hero-concepts")) {
    throw new Error("Disallowed /hero-concepts route leaked into sitemap.xml.");
  }

  const robotsTxt = await fs.readFile(path.join(outDir, "robots.txt"), "utf8");
  if (!robotsTxt.includes("https://talentwavedigital.com/sitemap.xml")) {
    throw new Error("robots.txt missing canonical sitemap URL.");
  }
  if (options.requireLlmsAndCrawlerPolicy) {
    if (!(await pathExists(path.join(outDir, "llms.txt")))) {
      throw new Error("Missing required static artifact: out/llms.txt");
    }
    for (const requiredAgent of [
      "OAI-SearchBot",
      "Claude-SearchBot",
      "PerplexityBot",
      "GPTBot",
      "ClaudeBot",
      "Google-Extended",
    ]) {
      if (!robotsTxt.includes(requiredAgent)) {
        throw new Error(`robots.txt missing policy rule for ${requiredAgent}`);
      }
    }
  }

  const allFiles = await walkFiles(outDir);
  const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));
  const jsFiles = allFiles.filter((f) => f.endsWith(".js"));

  let jsonLdScriptsValidated = 0;
  let checkedMediaRefsCount = 0;
  let checkedInternalLinksCount = 0;
  const homeJsonLdTypes = new Set<string>();

  for (const htmlFile of htmlFiles) {
    const html = await fs.readFile(htmlFile, "utf8");
    const relPath = path.relative(outDir, htmlFile);

    if (
      relPath !== "404.html" &&
      relPath !== "_not-found.html" &&
      relPath !== "hero-concepts.html" &&
      !html.includes('rel="canonical"')
    ) {
      throw new Error(`Missing canonical link tag in out/${relPath}`);
    }

    const mediaRefs = html.match(/\/cms-media\/[A-Za-z0-9._/-]+/g) ?? [];
    for (const ref of mediaRefs) {
      checkedMediaRefsCount += 1;
      const diskPath = path.join(outDir, ref.replace(/^\/+/, ""));
      if (!(await pathExists(diskPath))) {
        throw new Error(
          `Broken /cms-media reference '${ref}' in out/${relPath}`
        );
      }
    }

    const hrefRegex = /<a\b[^>]*\bhref=["'](\/[^"']*)["']/gi;
    let hrefMatch: RegExpExecArray | null;
    while ((hrefMatch = hrefRegex.exec(html)) !== null) {
      const targetHref = hrefMatch[1];
      checkedInternalLinksCount += 1;
      const resolved = await resolveInternalHref(outDir, targetHref);
      if (!resolved) {
        throw new Error(
          `Broken internal link '${targetHref}' in out/${relPath}`
        );
      }
    }

    for (const jsonText of extractJsonLdBlocks(html)) {
      const parsed = JSON.parse(jsonText) as Record<string, unknown>;
      const nodes: Record<string, unknown>[] = Array.isArray(parsed["@graph"])
        ? (parsed["@graph"] as Record<string, unknown>[]).map((node) => ({
            "@context": parsed["@context"],
            ...node,
          }))
        : [parsed];

      for (const node of nodes) {
        const validation = validateJsonLdObject(node);
        if (!validation.valid) {
          throw new Error(
            `Invalid JSON-LD in out/${relPath}: ${validation.errors.join("; ")}`
          );
        }
        const nodeType = node["@type"];
        if (relPath === "index.html" && typeof nodeType === "string") {
          homeJsonLdTypes.add(nodeType);
        }
        jsonLdScriptsValidated += 1;
      }
    }

    for (const pattern of forbiddenPatterns) {
      if (pattern.test(html)) {
        throw new Error(
          `Forbidden pattern ${pattern.source} matched in out/${relPath}`
        );
      }
    }
  }

  if (options.requireOrganizationWebSiteOnHome) {
    if (!homeJsonLdTypes.has("Organization") || !homeJsonLdTypes.has("WebSite")) {
      throw new Error(
        "Home page out/index.html missing Organization or WebSite JSON-LD structured data."
      );
    }
  }

  for (const jsFile of jsFiles) {
    const content = await fs.readFile(jsFile, "utf8");
    const relPath = path.relative(outDir, jsFile);
    for (const pattern of forbiddenPatterns) {
      if (pattern.test(content)) {
        throw new Error(
          `Forbidden pattern ${pattern.source} matched in bundle out/${relPath}`
        );
      }
    }
  }

  return {
    totalHtmlFiles: htmlFiles.length,
    jsonLdScriptsValidated,
    checkedMediaRefsCount,
    checkedInternalLinksCount,
  };
}

/**
 * Computes a deterministic file + SHA-256 manifest for the validated `out/` directory.
 */
export async function generateBuildManifest(outDir: string): Promise<BuildManifest> {
  const allFiles = (await walkFiles(outDir)).sort();
  const entries: BuildManifestEntry[] = [];
  let totalBytes = 0;

  for (const absPath of allFiles) {
    const bytes = await fs.readFile(absPath);
    const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
    totalBytes += bytes.byteLength;
    entries.push({
      path: path.relative(outDir, absPath).split(path.sep).join("/"),
      size: bytes.byteLength,
      sha256,
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    totalFiles: entries.length,
    totalBytes,
    files: entries,
  };
}

function resolveNextBinary(projectRoot: string): string {
  return path.join(projectRoot, "node_modules/.bin/next");
}

function logStep(step: number, total: number, message: string) {
  console.log(`[build-static ${step}/${total}] ${message}`);
}

export async function runDeterministicStaticBuild(options?: {
  projectRoot?: string;
  env?: Record<string, string | undefined>;
  fetchFn?: FetchLike;
  skipNextBuild?: boolean;
  nextBuildRunner?: (projectRoot: string, env: Record<string, string | undefined>) => void | Promise<void>;
}): Promise<BuildReport> {
  const startedAt = Date.now();
  const projectRoot = options?.projectRoot ?? process.cwd();
  const env = options?.env ?? process.env;
  const fetchFn = options?.fetchFn ?? fetch;

  // Step 1: Validate environment variables
  logStep(1, 13, "Validating build environment variables and secret isolation...");
  const forbiddenPublicVars = Object.keys(env).filter(
    (key) =>
      key.startsWith("NEXT_PUBLIC_") &&
      /(SECRET|TOKEN|PASSWORD|DATABASE_URL|POSTGRES)/i.test(key)
  );
  if (forbiddenPublicVars.length > 0) {
    throw new Error(
      `Forbidden sensitive variable prefixed with NEXT_PUBLIC_: ${forbiddenPublicVars.join(", ")}`
    );
  }

  // Step 2: Validate strict CMS integration configuration
  logStep(2, 13, "Validating CMS integration configuration and inquiry endpoint...");
  const config = getCmsConfig(env);
  const inquiryEndpoint = getPublicInquiryEndpoint(
    env.NEXT_PUBLIC_INQUIRY_API_URL
  );
  if (
    env.NODE_ENV === "production" &&
    config.enabled &&
    !config.allowStaticFallback &&
    !env.CMS_API_URL &&
    !env.NEXT_PUBLIC_CMS_URL
  ) {
    throw new Error(
      "CMS_API_URL is required for strict production CMS builds when CMS_ALLOW_STATIC_FALLBACK=false."
    );
  }

  let cmsReachable = false;
  let mediaSyncedCount = 0;
  let mediaReusedCount = 0;

  // Step 3: Check CMS API availability
  if (config.enabled) {
    logStep(
      3,
      13,
      `Checking CMS API availability at ${config.apiBaseUrl}/health (fallback=${config.allowStaticFallback})...`
    );
    const health = await probeCmsHealth(config, fetchFn);
    cmsReachable = health.ok;
    if (!health.ok) {
      const msg = `CMS health check failed (${health.reason ?? "unreachable"})`;
      if (!config.allowStaticFallback) {
        throw new Error(`${msg} and CMS_ALLOW_STATIC_FALLBACK=false.`);
      }
      console.warn(`WARN: ${msg}; continuing with static fallback.`);
    }
  } else {
    logStep(3, 13, "CMS integration disabled; running in explicit static fallback mode.");
  }

  // Step 4 & 5: Fetch and validate published CMS content
  logStep(4, 13, "Fetching published services, blog posts, pages, categories and website settings...");
  const [servicesCatalog, blogCatalog, siteConfigResult, pagesCatalog] = await Promise.all([
    getServicesCatalogFromSource({ config, fetchFn }),
    getBlogCatalogFromSource({ config, fetchFn }),
    getSiteConfigFromSource({ config, fetchFn }),
    getPagesCatalogFromSource({ config, fetchFn }),
  ]);

  logStep(5, 13, "Validating fetched catalog completeness and zero draft leakage...");
  if (config.enabled && !config.allowStaticFallback) {
    if (
      servicesCatalog.source !== "cms" ||
      blogCatalog.source !== "cms" ||
      siteConfigResult.source !== "cms"
    ) {
      throw new Error(
        "Strict CMS build expected CMS-backed services, blog, and website settings."
      );
    }
  }

  if (servicesCatalog.services.length === 0 || blogCatalog.articles.length === 0) {
    throw new Error("Catalog validation failed: empty services or blog articles.");
  }
  if (blogCatalog.articles.some((article) => !article.isPublished)) {
    throw new Error("Unpublished blog article detected in published build catalog.");
  }

  // Step 6: Run CMS media synchronization
  if (config.enabled && cmsReachable) {
    logStep(6, 13, "Synchronizing published CMS media assets into public/cms-media/...");
    const mirrorResult = await syncCmsMediaToPublic({
      config,
      fetchFn,
      outputDir: path.join(projectRoot, "public/cms-media"),
      manifestPath: path.join(projectRoot, "src/lib/cms/media-manifest.json"),
    });
    mediaSyncedCount = mirrorResult.syncedCount;
    mediaReusedCount = mirrorResult.reusedCount;
  } else {
    logStep(6, 13, "Skipping live media sync (CMS disabled or fallback mode).");
  }

  // Step 7: Verify mirrored media checksums on disk
  logStep(7, 13, "Verifying local mirrored media files and SHA-256 checksums...");
  const mediaVerifiedOnDiskCount = await verifyMirroredMediaOnDisk(projectRoot);

  // Step 8-12: Generate static build safely with rollback protection
  const outDir = path.join(projectRoot, "out");
  const backupOutDir = path.join(projectRoot, ".out-rollback-backup");
  let hadExistingOut = false;

  let summary: OutValidationSummary = {
    totalHtmlFiles: 0,
    jsonLdScriptsValidated: 0,
    checkedMediaRefsCount: 0,
    checkedInternalLinksCount: 0,
  };

  if (!options?.skipNextBuild) {
    await fs.rm(backupOutDir, { recursive: true, force: true });
    if (await pathExists(outDir)) {
      hadExistingOut = true;
      await fs.rename(outDir, backupOutDir);
    }

    try {
      logStep(8, 13, "Generating static website bundle via next build (output: export)...");
      // Clear Next.js build & fetch cache so unpublished or deleted CMS records never linger in stale exports.
      await fs.rm(path.join(projectRoot, ".next"), { recursive: true, force: true });
      if (options?.nextBuildRunner) {
        await options.nextBuildRunner(projectRoot, env);
      } else {
        const nextBin = resolveNextBinary(projectRoot);
        const buildResult = spawnSync(nextBin, ["build"], {
          cwd: projectRoot,
          env: { ...process.env, ...env },
          stdio: "inherit",
        });
        if (buildResult.status !== 0) {
          throw new Error(`next build failed with exit code ${buildResult.status ?? 1}.`);
        }
      }

      await Promise.all([
        fs.rm(path.join(outDir, `${EMPTY_DYNAMIC_SENTINEL}.html`), { force: true }),
        fs.rm(path.join(outDir, `${EMPTY_DYNAMIC_SENTINEL}.txt`), { force: true }),
        fs.rm(path.join(outDir, EMPTY_DYNAMIC_SENTINEL), { recursive: true, force: true }),
      ]);

      logStep(9, 13, "Validating generated routes, internal links, and mirrored assets...");
      logStep(10, 13, "Validating metadata, canonical URLs, and structured JSON-LD...");
      logStep(11, 13, "Validating sitemap.xml and robots.txt...");
      logStep(12, 13, "Scanning exported HTML and JS bundles for secret leakage...");

      summary = await validateOutDirectory({
        outDir,
        expectedServiceSlugs: servicesCatalog.services
          .filter((s) => s.cmsSeo?.robots?.noIndex !== true)
          .map((s) => s.slug),
        expectedArticleSlugs: blogCatalog.articles
          .filter((a) => a.isPublished && a.seoMeta?.robots?.noIndex !== true)
          .map((a) => a.slug),
        expectedDynamicPageSlugs: pagesCatalog.pages
          .filter(
            (p) =>
              isPublishableDynamicCmsPage(p) &&
              p.seoMeta?.robots?.noIndex !== true
          )
          .map((p) => p.slug),
        requireOrganizationWebSiteOnHome: true,
        requireLlmsAndCrawlerPolicy: true,
      });

      await fs.rm(backupOutDir, { recursive: true, force: true });
    } catch (err) {
      await fs.rm(outDir, { recursive: true, force: true });
      if (hadExistingOut && (await pathExists(backupOutDir))) {
        await fs.rename(backupOutDir, outDir);
      }
      throw err;
    }
  } else {
    logStep(8, 13, "Skipping next build execution (unit test mode).");
    logStep(9, 13, "Skipped route validation (unit test mode).");
    logStep(10, 13, "Skipped JSON-LD validation (unit test mode).");
    logStep(11, 13, "Skipped sitemap/robots validation (unit test mode).");
    logStep(12, 13, "Skipped bundle scan (unit test mode).");
  }

  // Step 13: Write build-report.json and build-manifest.json outside out/
  logStep(13, 13, "Generating build-report.json and build-manifest.json outside out/...");
  const mode: BuildReport["mode"] = !config.enabled
    ? "static-fallback"
    : config.allowStaticFallback
      ? "cms-with-fallback"
      : "cms-strict";

  const report: BuildReport = {
    status: "passed",
    builtAt: new Date().toISOString(),
    mode,
    cmsOrigin: config.cmsOrigin,
    inquiryEndpoint,
    allowStaticFallback: config.allowStaticFallback,
    cmsReachable,
    mediaSyncedCount,
    mediaReusedCount,
    mediaVerifiedOnDiskCount,
    publishedServicesCount: servicesCatalog.services.length,
    publishedArticlesCount: blogCatalog.articles.length,
    totalHtmlFiles: summary.totalHtmlFiles,
    jsonLdScriptsValidated: summary.jsonLdScriptsValidated,
    checkedInternalLinksCount: summary.checkedInternalLinksCount,
    outDir: "out",
    manifestPath: "build-manifest.json",
    durationMs: Date.now() - startedAt,
  };

  if (!options?.skipNextBuild) {
    const manifest = await generateBuildManifest(outDir);
    await Promise.all([
      fs.writeFile(
        path.join(projectRoot, "build-report.json"),
        `${JSON.stringify(report, null, 2)}\n`,
        "utf8"
      ),
      fs.writeFile(
        path.join(projectRoot, "build-manifest.json"),
        `${JSON.stringify(manifest, null, 2)}\n`,
        "utf8"
      ),
    ]);
  }

  console.log(JSON.stringify(report, null, 2));
  return report;
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  runDeterministicStaticBuild().catch((err) => {
    console.error(
      "Static export build pipeline failed:",
      err instanceof Error ? err.message : err
    );
    process.exit(1);
  });
}
