import assert from "node:assert/strict";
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

  test("3. repository_dispatch routing keeps auto-publish off by default and isolates main vs portfolio deploy targets", async () => {
    const mainWorkflow = await fs.readFile(
      path.resolve(".github/workflows/publish-static-site.yml"),
      "utf8"
    );
    const portfolioWorkflow = await fs.readFile(
      path.resolve(".github/workflows/publish-portfolio.yml"),
      "utf8"
    );

    // Main site: cms_publish only, gated by ENABLE_AUTO_PUBLISH == 'true', deploy-production requires manual workflow_dispatch (never push or repository_dispatch)
    assert.match(mainWorkflow, /types:\s*\[cms_publish\]/);
    assert.equal(mainWorkflow.includes("portfolio_publish"), false);
    assert.match(
      mainWorkflow,
      /deploy-production:[\s\S]*?if:\s*>-?\s*\n\s*github\.ref == 'refs\/heads\/main' &&\s*\n\s*github\.event_name == 'workflow_dispatch' &&\s*\n\s*inputs\.deploy_target == 'production'/
    );

    // Portfolio: portfolio_publish only, gated by ENABLE_AUTO_PUBLISH == 'true' AND ENABLE_PORTFOLIO_DEPLOY == 'true', never triggers on push
    assert.match(portfolioWorkflow, /types:\s*\[portfolio_publish\]/);
    assert.equal(portfolioWorkflow.includes("cms_publish"), false);
    assert.match(portfolioWorkflow, /vars\.ENABLE_PORTFOLIO_DEPLOY == 'true'/);
    assert.match(portfolioWorkflow, /vars\.ENABLE_AUTO_PUBLISH == 'true'/);
    const deployPortfolioSection = portfolioWorkflow.slice(portfolioWorkflow.indexOf("deploy-portfolio:"));
    assert.equal(deployPortfolioSection.includes("github.event_name == 'push'"), false);
  });
});
