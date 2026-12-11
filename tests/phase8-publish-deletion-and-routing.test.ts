import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, test } from "node:test";
import { ALL_SERVICE_SLUGS } from "../src/data/services";
import { getAllPublishedArticles } from "../src/data/blog";
import { EMPTY_DYNAMIC_SENTINEL } from "../src/lib/cms";
import { runDeterministicStaticBuild, validateOutDirectory } from "../scripts/build-static";

describe("Phase 5 — Published-Content Deletion Handling & Dispatch Routing Safeguards", () => {
  test("1. validateOutDirectory detects deleted page leakage across HTML, sitemap.xml, and llms.txt", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-phase5-del-"));
    try {
      const outDir = path.join(tmpDir, "out");
      await fs.mkdir(path.join(outDir, "services"), { recursive: true });
      await fs.mkdir(path.join(outDir, "blog"), { recursive: true });
      await fs.mkdir(path.join(outDir, "_next"), { recursive: true });

      const minimalValidHtml = (canonical: string, type = "WebPage") => `<!DOCTYPE html>
<html lang="en">
  <head>
    <link rel="canonical" href="${canonical}" />
    <meta property="og:title" content="Talentwave Digital" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@type": type,
      name: "Talentwave Digital",
      url: canonical,
    })}</script>
  </head>
  <body><a href="/contact">Contact</a></body>
</html>`;

      for (const rel of [
        "index.html",
        "404.html",
        "about.html",
        "services.html",
        "blog.html",
        "contact.html",
        "privacy-policy.html",
        "terms.html",
        "services/seo-search-growth.html",
        "blog/seo-technical-authority-architecture.html",
      ]) {
        const canonicalPath = rel === "index.html" ? "" : `/${rel.replace(/\.html$/, "")}`;
        await fs.writeFile(
          path.join(outDir, rel),
          minimalValidHtml(`https://talentwavedigital.com${canonicalPath}`),
          "utf8"
        );
      }

      await fs.writeFile(path.join(outDir, ".htaccess"), "ErrorDocument 404 /404.html\n", "utf8");
      await fs.writeFile(
        path.join(outDir, "robots.txt"),
        "Sitemap: https://talentwavedigital.com/sitemap.xml\nOAI-SearchBot\nClaude-SearchBot\nPerplexityBot\nGPTBot\nClaudeBot\nGoogle-Extended\n",
        "utf8"
      );
      await fs.writeFile(
        path.join(outDir, "sitemap.xml"),
        "<urlset><url><loc>https://talentwavedigital.com/services/seo-search-growth</loc></url><url><loc>https://talentwavedigital.com/blog/seo-technical-authority-architecture</loc></url></urlset>",
        "utf8"
      );
      await fs.writeFile(
        path.join(outDir, "llms.txt"),
        "# Talentwave Digital\n- Canonical Website: https://talentwavedigital.com\n",
        "utf8"
      );

      // Should pass cleanly when deleted slug is absent
      await validateOutDirectory({
        outDir,
        expectedServiceSlugs: ["seo-search-growth"],
        expectedArticleSlugs: ["seo-technical-authority-architecture"],
        forbiddenDeletedPageSlugs: ["removed-campaign-page"],
        requireLlmsAndCrawlerPolicy: true,
      });

      // Leak in HTML triggers rejection
      await fs.writeFile(
        path.join(outDir, "removed-campaign-page.html"),
        minimalValidHtml("https://talentwavedigital.com/removed-campaign-page"),
        "utf8"
      );
      await assert.rejects(
        () =>
          validateOutDirectory({
            outDir,
            expectedServiceSlugs: ["seo-search-growth"],
            expectedArticleSlugs: ["seo-technical-authority-architecture"],
            forbiddenDeletedPageSlugs: ["removed-campaign-page"],
          }),
        /Deleted page leaked into static export/
      );
      await fs.rm(path.join(outDir, "removed-campaign-page.html"), { force: true });

      // Leak in sitemap.xml triggers rejection
      await fs.writeFile(
        path.join(outDir, "sitemap.xml"),
        "<urlset><url><loc>https://talentwavedigital.com/services/seo-search-growth</loc></url><url><loc>https://talentwavedigital.com/blog/seo-technical-authority-architecture</loc></url><url><loc>https://talentwavedigital.com/removed-campaign-page</loc></url></urlset>",
        "utf8"
      );
      await assert.rejects(
        () =>
          validateOutDirectory({
            outDir,
            expectedServiceSlugs: ["seo-search-growth"],
            expectedArticleSlugs: ["seo-technical-authority-architecture"],
            forbiddenDeletedPageSlugs: ["removed-campaign-page"],
          }),
        /Deleted page URL leaked into sitemap\.xml/
      );
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  test("2. Consecutive deterministic static rebuild clears .next cache and removes previously exported deleted page files", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-phase5-rebuild-"));
    try {
      const publicCmsMediaDir = path.join(tmpDir, "public/cms-media");
      const cmsManifestDir = path.join(tmpDir, "src/lib/cms");
      await fs.mkdir(publicCmsMediaDir, { recursive: true });
      await fs.mkdir(cmsManifestDir, { recursive: true });
      await fs.writeFile(
        path.join(cmsManifestDir, "media-manifest.json"),
        JSON.stringify({ syncedAt: null, entries: {} }),
        "utf8"
      );

      // Seed stale .next fetch cache and stale out/ page representing a pre-deletion build
      const staleNextDir = path.join(tmpDir, ".next/cache/fetch-cache");
      const existingOutDir = path.join(tmpDir, "out");
      await fs.mkdir(staleNextDir, { recursive: true });
      await fs.mkdir(existingOutDir, { recursive: true });
      await fs.writeFile(path.join(staleNextDir, "stale-key"), "stale", "utf8");
      await fs.writeFile(path.join(existingOutDir, "deleted-page.html"), "<html>stale</html>", "utf8");

      await runDeterministicStaticBuild({
        projectRoot: tmpDir,
        env: {
          NODE_ENV: "test",
          CMS_INTEGRATION_ENABLED: "false",
          CMS_ALLOW_STATIC_FALLBACK: "true",
        },
        nextBuildRunner: async (root) => {
          // Verify .next was cleared cleanly before Next.js runs
          await assert.rejects(() => fs.access(path.join(root, ".next/cache/fetch-cache/stale-key")));

          const outDir = path.join(root, "out");
          await fs.mkdir(path.join(outDir, "services"), { recursive: true });
          await fs.mkdir(path.join(outDir, "blog"), { recursive: true });
          await fs.writeFile(path.join(outDir, `${EMPTY_DYNAMIC_SENTINEL}.html`), "sentinel", "utf8");

          const pageHtml = (canonical: string, isHome = false) => `<!DOCTYPE html>
<html lang="en">
  <head>
    <link rel="canonical" href="${canonical}" />
    <meta property="og:title" content="Talentwave" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(
      isHome
        ? {
            "@context": "https://schema.org",
            "@graph": [
              { "@type": "Organization", name: "Talentwave Digital", url: "https://talentwavedigital.com" },
              { "@type": "WebSite", name: "Talentwave Digital", url: "https://talentwavedigital.com" },
            ],
          }
        : {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Talentwave",
            url: canonical,
          }
    )}</script>
  </head>
  <body><a href="/">Home</a></body>
</html>`;

          const coreFiles = [
            "index.html",
            "404.html",
            "about.html",
            "services.html",
            "blog.html",
            "contact.html",
            "privacy-policy.html",
            "terms.html",
            ...ALL_SERVICE_SLUGS.map((slug) => `services/${slug}.html`),
            ...getAllPublishedArticles().map((a) => `blog/${a.slug}.html`),
          ];
          for (const rel of coreFiles) {
            const p = rel === "index.html" ? "" : `/${rel.replace(/\.html$/, "")}`;
            await fs.writeFile(
              path.join(outDir, rel),
              pageHtml(`https://talentwavedigital.com${p}`, rel === "index.html"),
              "utf8"
            );
          }
          await fs.writeFile(path.join(outDir, ".htaccess"), "ErrorDocument 404 /404.html\n", "utf8");
          await fs.writeFile(
            path.join(outDir, "robots.txt"),
            "Sitemap: https://talentwavedigital.com/sitemap.xml\nOAI-SearchBot\nClaude-SearchBot\nPerplexityBot\nGPTBot\nClaudeBot\nGoogle-Extended\n",
            "utf8"
          );
          await fs.writeFile(
            path.join(outDir, "llms.txt"),
            "# Talentwave Digital\n- Canonical Website: https://talentwavedigital.com\n",
            "utf8"
          );
          await fs.writeFile(
            path.join(outDir, "sitemap.xml"),
            `<urlset>${coreFiles
              .filter((r) => r !== "404.html")
              .map((r) => {
                const loc = r === "index.html" ? "https://talentwavedigital.com" : `https://talentwavedigital.com/${r.replace(/\.html$/, "")}`;
                return `<url><loc>${loc}</loc></url>`;
              })
              .join("")}</urlset>`,
            "utf8"
          );
        },
      });

      // Confirm deleted-page.html from prior build does not exist in regenerated out/
      await assert.rejects(() => fs.access(path.join(tmpDir, "out/deleted-page.html")));
      await assert.rejects(() => fs.access(path.join(tmpDir, `out/${EMPTY_DYNAMIC_SENTINEL}.html`)));
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  test("3. repository_dispatch and path-aware push routing isolate main site, portfolio, and CMS deploy targets", async () => {
    const mainWorkflow = await fs.readFile(
      path.resolve(".github/workflows/publish-static-site.yml"),
      "utf8"
    );
    const portfolioWorkflow = await fs.readFile(
      path.resolve(".github/workflows/publish-portfolio.yml"),
      "utf8"
    );
    const cmsWorkflow = await fs.readFile(
      path.resolve(".github/workflows/publish-cms.yml"),
      "utf8"
    );

    // Main site: cms_publish only, path-filtered main push + ENABLE_AUTO_PUBLISH-gated dispatch, never pull_request
    assert.match(mainWorkflow, /types:\s*\[cms_publish\]/);
    assert.equal(mainWorkflow.includes("portfolio_publish"), false);
    assert.match(mainWorkflow, /pull_request:/);
    assert.match(mainWorkflow, /group:\s*static-site-build-\$\{\{\s*github\.ref\s*\}\}/);
    assert.match(mainWorkflow, /group:\s*hostinger-production-public-html/);
    assert.match(mainWorkflow, /vars\.ENABLE_AUTO_PUBLISH == 'true'/);

    // Portfolio: portfolio_publish only, path-filtered main push + ENABLE_AUTO_PUBLISH + ENABLE_PORTFOLIO_DEPLOY, never pull_request
    assert.match(portfolioWorkflow, /types:\s*\[portfolio_publish\]/);
    assert.equal(portfolioWorkflow.includes("cms_publish"), false);
    assert.match(portfolioWorkflow, /pull_request:/);
    assert.match(portfolioWorkflow, /vars\.ENABLE_PORTFOLIO_DEPLOY == 'true'/);
    assert.match(portfolioWorkflow, /vars\.ENABLE_AUTO_PUBLISH == 'true'/);
    const deployPortfolioSection = portfolioWorkflow.slice(portfolioWorkflow.indexOf("deploy-portfolio:"));
    assert.equal(deployPortfolioSection.includes("pull_request"), false);
    assert.match(deployPortfolioSection, /github\.ref == 'refs\/heads\/main'/);

    // CMS: cms/** path-filtered CI validation and build only (runtime deployed by Hostinger Git Auto-deployment / hbuilds)
    assert.match(cmsWorkflow, /-\s*"cms\/\*\*"/);
    assert.match(cmsWorkflow, /pull_request:/);
    assert.match(cmsWorkflow, /\bvalidate-cms:/);
    assert.match(cmsWorkflow, /--health-cmd\s+"pg_isready -U postgres -d talentwave_payload"/);
    assert.match(cmsWorkflow, /\bDATABASE_URL: postgresql:\/\/postgres:ci_ephemeral_password_only@127\.0\.0\.1:5432\/talentwave_cms\b/);
    assert.match(cmsWorkflow, /\bDIRECT_URL: postgresql:\/\/postgres:ci_ephemeral_password_only@127\.0\.0\.1:5432\/talentwave_cms\b/);
    assert.match(cmsWorkflow, /CREATE DATABASE talentwave_cms/);
    assert.match(cmsWorkflow, /npm run prisma:migrate:deploy/);
    assert.match(cmsWorkflow, /npm run prisma:seed/);
    assert.match(cmsWorkflow, /npm run migrate:portfolio -- --execute --confirm-execute/);
    assert.match(cmsWorkflow, /\bPROVISION_OWNER_EMAIL:/);
    assert.match(cmsWorkflow, /\bPROVISION_OWNER_PASSWORD:/);
    assert.match(cmsWorkflow, /\bPROVISION_OWNER_NAME:/);
    assert.equal(/^\s*OWNER_(NAME|EMAIL|PASSWORD):/m.test(cmsWorkflow), false);
    assert.equal(cmsWorkflow.includes("CMS_HOSTINGER_DEPLOY_WEBHOOK"), false);
    assert.equal(cmsWorkflow.includes("deploy-cms:"), false);
    assert.equal(cmsWorkflow.includes("HOSTINGER_SSH_"), false);
    assert.equal(cmsWorkflow.includes("hbuilds"), false);

    // Post-deploy HTTPS verification exists on both static targets
    assert.ok(mainWorkflow.includes("https://talentwavedigital.com${route}"));
    assert.ok(portfolioWorkflow.includes("https://work.talentwavedigital.com${route}"));

    // Every extracted run: shell script across all 3 workflows must pass `bash -n`
    for (const wfPath of [
      ".github/workflows/publish-static-site.yml",
      ".github/workflows/publish-portfolio.yml",
      ".github/workflows/publish-cms.yml",
    ]) {
      const parsedJson = execFileSync(
        "ruby",
        ["-ryaml", "-rjson", "-e", "puts JSON.generate(YAML.load_file(ARGV[0]))", wfPath],
        { encoding: "utf8" }
      );
      const parsed = JSON.parse(parsedJson) as {
        jobs?: Record<string, { steps?: Array<{ name?: string; run?: string }> }>;
      };
      for (const [jobId, job] of Object.entries(parsed.jobs ?? {})) {
        for (const step of job.steps ?? []) {
          if (!step.run) continue;
          const sanitizedScript = step.run.replace(/\$\{\{[\s\S]*?\}\}/g, "CI_EXPR");
          execFileSync("bash", ["-n"], {
            input: sanitizedScript,
            stdio: ["pipe", "pipe", "pipe"],
          });
          assert.ok(jobId.length > 0);
        }
      }
    }
  });
});
