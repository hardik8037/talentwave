import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { getPortfolioCmsConfig } from "../src/lib/cms/config";
import { getPortfolioCatalogFromSource } from "../src/lib/cms/client";
import { syncPortfolioCmsMediaToPublic } from "../src/lib/cms/media-mirror";

export interface PortfolioBuildReport {
  status: "passed";
  builtAt: string;
  mode: "cms-strict" | "cms-with-fallback" | "static-fallback";
  cmsOrigin: string;
  portfolioSiteUrl: string;
  publishedProjectsCount: number;
  mediaSyncedCount: number;
  mediaReusedCount: number;
  totalHtmlFiles: number;
  outDir: string;
  manifestPath: string;
  durationMs: number;
}

const FORBIDDEN_PATTERNS: RegExp[] = [
  /PAYLOAD_SECRET/i,
  /PAYLOAD_DATABASE_URL/i,
  /postgresql:\/\//i,
  /talentwave_payload/i,
  /127\.0\.0\.1:5432/,
];

async function walkFiles(dir: string): Promise<string[]> {
  const results: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full)));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

export async function runPortfolioStaticBuild(): Promise<PortfolioBuildReport> {
  const startMs = Date.now();
  const rootDir = process.cwd();
  const config = getPortfolioCmsConfig();

  let mediaSyncedCount = 0;
  let mediaReusedCount = 0;

  if (config.enabled) {
    try {
      const mirrorResult = await syncPortfolioCmsMediaToPublic({ config });
      mediaSyncedCount = mirrorResult.syncedCount;
      mediaReusedCount = mirrorResult.reusedCount;
    } catch (err) {
      if (!config.allowStaticFallback) {
        throw err;
      }
    }
  }

  const catalog = await getPortfolioCatalogFromSource({ config });

  await fs.rm(path.join(rootDir, ".next"), { recursive: true, force: true });

  const buildResult = spawnSync(
    process.platform === "win32" ? "npx.cmd" : "npx",
    ["next", "build"],
    {
      cwd: rootDir,
      stdio: "inherit",
      env: process.env,
    }
  );

  if (buildResult.status !== 0) {
    throw new Error(`Portfolio Next.js static build exited with code ${buildResult.status ?? 1}.`);
  }

  const outDir = path.join(rootDir, "out");
  const requiredFiles = ["index.html", "404.html", "sitemap.xml", "robots.txt", ".htaccess"];
  for (const rel of requiredFiles) {
    const stat = await fs.stat(path.join(outDir, rel));
    if (!stat.isFile() || stat.size === 0) {
      throw new Error(`Missing or empty required static artifact: out/${rel}`);
    }
  }

  const allOutFiles = await walkFiles(outDir);
  const htmlFiles = allOutFiles.filter((file) => file.endsWith(".html"));
  if (htmlFiles.length === 0) {
    throw new Error("No HTML files emitted in portfolio out/");
  }

  const manifestEntries = [];
  let totalBytes = 0;
  for (const absPath of allOutFiles) {
    const relPath = path.relative(outDir, absPath).split(path.sep).join("/");
    const contentBuf = await fs.readFile(absPath);
    if (absPath.endsWith(".html") || absPath.endsWith(".js") || absPath.endsWith(".txt")) {
      const text = contentBuf.toString("utf8");
      for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.test(text)) {
          throw new Error(`Forbidden internal secret/URI pattern detected in out/${relPath}.`);
        }
      }
    }
    const sha256 = crypto.createHash("sha256").update(contentBuf).digest("hex");
    totalBytes += contentBuf.length;
    manifestEntries.push({
      path: relPath,
      size: contentBuf.length,
      sha256,
    });
  }

  const manifestPath = path.join(rootDir, "build-manifest.json");
  await fs.writeFile(
    manifestPath,
    `${JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        totalFiles: manifestEntries.length,
        totalBytes,
        files: manifestEntries,
      },
      null,
      2
    )}\n`,
    "utf8"
  );

  const report: PortfolioBuildReport = {
    status: "passed",
    builtAt: new Date().toISOString(),
    mode: !config.enabled
      ? "static-fallback"
      : config.allowStaticFallback
        ? "cms-with-fallback"
        : "cms-strict",
    cmsOrigin: config.cmsOrigin,
    portfolioSiteUrl: config.portfolioSiteUrl,
    publishedProjectsCount: catalog.projects.length,
    mediaSyncedCount,
    mediaReusedCount,
    totalHtmlFiles: htmlFiles.length,
    outDir,
    manifestPath,
    durationMs: Date.now() - startMs,
  };

  await fs.writeFile(
    path.join(rootDir, "build-report.json"),
    `${JSON.stringify(report, null, 2)}\n`,
    "utf8"
  );

  return report;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runPortfolioStaticBuild()
    .then((report) => {
      console.log(JSON.stringify(report, null, 2));
    })
    .catch((err) => {
      console.error(
        "Portfolio static build failed:",
        err instanceof Error ? err.message : err
      );
      process.exit(1);
    });
}
