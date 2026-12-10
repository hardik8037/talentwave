import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, test } from "node:test";
import {
  computeStaleStaticHtmlCleanupPlan,
  executeStaleStaticHtmlCleanup,
  normalizeSafeManifestRelativePath,
  StaleCleanupValidationError,
  type StaticBuildManifest,
} from "../scripts/stale-static-cleanup";

describe("Phase 6 — Safe Manifest-Based Stale Static HTML Cleanup", () => {
  test("1. Missing previous manifest fails safe with skipped-missing-manifest and zero deletions", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-clean-missing-"));
    try {
      const nextManifestPath = path.join(tmpDir, "next-manifest.json");
      await fs.writeFile(
        nextManifestPath,
        JSON.stringify({ files: [{ path: "index.html" }] }),
        "utf8"
      );

      const plan = await computeStaleStaticHtmlCleanupPlan({
        previousManifestPath: path.join(tmpDir, "does-not-exist.json"),
        nextManifestPath,
      });

      assert.equal(plan.status, "skipped-missing-manifest");
      assert.equal(plan.dryRun, true);
      assert.deepEqual(plan.staleHtmlFiles, []);

      const execResult = await executeStaleStaticHtmlCleanup({
        targetDir: tmpDir,
        plan,
        dryRun: false,
        confirmExecute: true,
      });
      assert.equal(execResult.status, "skipped-missing-manifest");
      assert.deepEqual(execResult.deletedFiles, []);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  test("2. Rejects path traversal, leading slash, backslash, and unsafe shell chars fail-closed", async () => {
    for (const unsafePath of [
      "../secret.html",
      "blog/../../etc/passwd",
      "/absolute/path.html",
      "win\\backslash.html",
      "dir//double.html",
      "bad$(cmd).html",
      "./dot.html",
    ]) {
      assert.throws(
        () => normalizeSafeManifestRelativePath(unsafePath),
        StaleCleanupValidationError,
        `Expected unsafe path rejection for: ${unsafePath}`
      );
    }

    const tamperedPrev: StaticBuildManifest = {
      files: [{ path: "../../wp-config.php" }, { path: "old-page.html" }],
    };
    const nextManifest: StaticBuildManifest = {
      files: [{ path: "index.html" }],
    };
    await assert.rejects(
      () =>
        computeStaleStaticHtmlCleanupPlan({
          previousManifest: tamperedPrev,
          nextManifest,
        }),
      StaleCleanupValidationError
    );
  });

  test("3. Protects wordpress-old, .private, .tmb, preview, config files, and non-HTML assets", async () => {
    const prevManifest: StaticBuildManifest = {
      files: [
        { path: "index.html" },
        { path: "404.html" },
        { path: ".htaccess" },
        { path: "robots.txt" },
        { path: "sitemap.xml" },
        { path: "llms.txt" },
        { path: "wordpress-old/index.html" },
        { path: ".private/secret.html" },
        { path: ".tmb/thumb.html" },
        { path: "preview/stage.html" },
        { path: "_next/static/chunk.js" },
        { path: "_next/static/chunks/app/[slug]/page-1511f020a2773a24.js" },
        { path: "cms-media/deleted-hero.jpg" },
        { path: "old-promo.html" },
        { path: "blog/retired-article.html" },
        { path: "services/removed-service.html" },
        { path: "campaigns/2026/winter/index.html" },
      ],
    };
    const nextManifest: StaticBuildManifest = {
      files: [{ path: "index.html" }, { path: "404.html" }],
    };

    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-clean-plan-"));
    try {
      const planOut = path.join(tmpDir, "stale-html-cleanup-plan.json");
      const plan = await computeStaleStaticHtmlCleanupPlan({
        previousManifest: prevManifest,
        nextManifest,
        planOutputPath: planOut,
      });

      assert.equal(plan.status, "ready");
      assert.equal(plan.dryRun, true);
      assert.deepEqual(plan.staleHtmlFiles, [
        "blog/retired-article.html",
        "campaigns/2026/winter/index.html",
        "old-promo.html",
        "services/removed-service.html",
      ]);

      for (const expectedProtected of [
        ".htaccess",
        "sitemap.xml",
        "llms.txt",
        "robots.txt",
        "wordpress-old/index.html",
        ".private/secret.html",
        ".tmb/thumb.html",
        "preview/stage.html",
      ]) {
        assert.ok(
          plan.rejectedProtectedFiles.includes(expectedProtected),
          `Expected ${expectedProtected} in rejectedProtectedFiles`
        );
      }

      assert.ok(plan.ignoredNonHtmlFiles.includes("cms-media/deleted-hero.jpg"));

      const writtenRaw = await fs.readFile(planOut, "utf8");
      const writtenPlan = JSON.parse(writtenRaw) as { staleHtmlFiles: string[] };
      assert.deepEqual(writtenPlan.staleHtmlFiles, plan.staleHtmlFiles);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  test("4. Dry-run preserves files; controlled execution removes ONLY stale nested/root HTML and never touches protected paths", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-clean-exec-"));
    try {
      await fs.mkdir(path.join(tmpDir, "wordpress-old"), { recursive: true });
      await fs.mkdir(path.join(tmpDir, ".private"), { recursive: true });
      await fs.mkdir(path.join(tmpDir, ".tmb"), { recursive: true });
      await fs.mkdir(path.join(tmpDir, "blog"), { recursive: true });
      await fs.mkdir(path.join(tmpDir, "campaigns/2026"), { recursive: true });

      const keepFiles = [
        "index.html",
        "404.html",
        ".htaccess",
        "wordpress-old/index.html",
        ".private/cache.html",
        ".tmb/thumb.html",
        "blog/live-article.html",
      ];
      const staleFiles = ["deleted-landing.html", "blog/stale-post.html", "campaigns/2026/offer.html"];

      for (const rel of [...keepFiles, ...staleFiles]) {
        await fs.writeFile(path.join(tmpDir, rel), `<html>${rel}</html>`, "utf8");
      }

      const plan = await computeStaleStaticHtmlCleanupPlan({
        previousManifest: {
          files: [
            ...keepFiles.map((p) => ({ path: p })),
            ...staleFiles.map((p) => ({ path: p })),
          ],
        },
        nextManifest: {
          files: [{ path: "index.html" }, { path: "404.html" }, { path: "blog/live-article.html" }],
        },
      });

      // Dry-run does not delete anything
      const dryResult = await executeStaleStaticHtmlCleanup({
        targetDir: tmpDir,
        plan,
        dryRun: true,
      });
      assert.equal(dryResult.dryRun, true);
      for (const rel of staleFiles) {
        await fs.access(path.join(tmpDir, rel));
      }

      // Controlled execution removes ONLY staleFiles
      const execResult = await executeStaleStaticHtmlCleanup({
        targetDir: tmpDir,
        plan,
        dryRun: false,
        confirmExecute: true,
      });
      assert.equal(execResult.status, "executed");
      assert.deepEqual(execResult.deletedFiles, [
        "blog/stale-post.html",
        "campaigns/2026/offer.html",
        "deleted-landing.html",
      ]);

      for (const rel of staleFiles) {
        await assert.rejects(() => fs.access(path.join(tmpDir, rel)));
      }
      for (const rel of keepFiles) {
        await fs.access(path.join(tmpDir, rel));
      }
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  test("5. Two-manifest CLI dry-run detects retired HTML pages absent from next manifest while excluding protected paths", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-clean-cli-"));
    try {
      const prevPath = path.join(tmpDir, "prev-manifest.json");
      const nextPath = path.join(tmpDir, "next-manifest.json");
      const planOutPath = path.join(tmpDir, "dry-run-plan.json");

      await fs.writeFile(
        prevPath,
        JSON.stringify({
          generatedAt: "2026-12-09T00:00:00.000Z",
          files: [
            { path: "index.html" },
            { path: "404.html" },
            { path: ".htaccess" },
            { path: "robots.txt" },
            { path: "sitemap.xml" },
            { path: "llms.txt" },
            { path: "wordpress-old/wp-login.php" },
            { path: "wordpress-old/legacy-page.html" },
            { path: ".private/internal.html" },
            { path: ".tmb/cache.html" },
            { path: "_next/static/chunks/app/[slug]/page-abc123.js" },
            { path: "cms-media/old-asset.webp" },
            { path: "retired-landing.html" },
            { path: "blog/retired-post.html" },
          ],
        }),
        "utf8"
      );

      await fs.writeFile(
        nextPath,
        JSON.stringify({
          generatedAt: "2026-12-10T00:00:00.000Z",
          files: [
            { path: "index.html" },
            { path: "404.html" },
            { path: ".htaccess" },
            { path: "robots.txt" },
            { path: "sitemap.xml" },
            { path: "llms.txt" },
            { path: "_next/static/chunks/app/[slug]/page-def456.js" },
          ],
        }),
        "utf8"
      );

      const cliRes = spawnSync(
        process.execPath,
        [
          "--import",
          "tsx",
          path.resolve("scripts/stale-static-cleanup.ts"),
          "--prev",
          prevPath,
          "--next",
          nextPath,
          "--plan-out",
          planOutPath,
        ],
        {
          cwd: process.cwd(),
          encoding: "utf8",
        }
      );
      assert.equal(cliRes.status, 0, cliRes.stderr);

      const plan = JSON.parse(await fs.readFile(planOutPath, "utf8")) as {
        status: string;
        dryRun: boolean;
        staleHtmlFiles: string[];
        rejectedProtectedFiles: string[];
        ignoredNonHtmlFiles: string[];
      };

      assert.equal(plan.status, "ready");
      assert.equal(plan.dryRun, true);
      assert.deepEqual(plan.staleHtmlFiles, [
        "blog/retired-post.html",
        "retired-landing.html",
      ]);
      assert.ok(plan.rejectedProtectedFiles.includes("wordpress-old/legacy-page.html"));
      assert.ok(plan.rejectedProtectedFiles.includes("wordpress-old/wp-login.php"));
      assert.ok(plan.rejectedProtectedFiles.includes(".private/internal.html"));
      assert.ok(plan.rejectedProtectedFiles.includes(".tmb/cache.html"));
      assert.ok(plan.rejectedProtectedFiles.includes("_next/static/chunks/app/[slug]/page-abc123.js"));
      assert.ok(plan.ignoredNonHtmlFiles.includes("cms-media/old-asset.webp"));
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
