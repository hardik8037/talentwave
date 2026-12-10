import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test, { describe } from "node:test";
import nextConfig from "../next.config";
import {
  buildCmsInquiryPayload,
  extractCmsInquiryError,
} from "../src/components/contact/contact-form-section";
import { getPublicInquiryEndpoint } from "../src/lib/cms";
import robots, { dynamic as robotsDynamic } from "../src/app/robots";
import sitemap, { dynamic as sitemapDynamic } from "../src/app/sitemap";
import {
  generateBuildManifest,
  runDeterministicStaticBuild,
  validateOutDirectory,
} from "../scripts/build-static";

describe("Talentwave Digital — Phase 4D Static Export, Contact Integration & Build Pipeline", () => {
  test("1. Next.js config enables static export, unoptimized images, and removes incompatible server headers()", () => {
    assert.equal(nextConfig.output, "export");
    assert.equal(nextConfig.images?.unoptimized, true);
    assert.equal("headers" in nextConfig, false);
  });

  test("2. Sitemap and robots enforce force-static and exclude draft / noindex routes", async () => {
    assert.equal(sitemapDynamic, "force-static");
    assert.equal(robotsDynamic, "force-static");

    const robotsConfig = robots();
    assert.equal(robotsConfig.sitemap, "https://talentwavedigital.com/sitemap.xml");

    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    assert.ok(urls.includes("https://talentwavedigital.com"));
    assert.ok(urls.includes("https://talentwavedigital.com/services"));
    assert.ok(urls.includes("https://talentwavedigital.com/blog"));
    assert.ok(urls.includes("https://talentwavedigital.com/contact"));
    assert.ok(urls.includes("https://talentwavedigital.com/services/google-ads"));
    assert.equal(
      urls.some((u) => u.includes("internal-market-architecture-draft-only")),
      false
    );
  });

  test("3. Legacy /api/contact route handler is removed and Hostinger .htaccess is configured", async () => {
    const legacyRoutePath = path.resolve(
      process.cwd(),
      "src/app/api/contact/route.ts"
    );
    await assert.rejects(() => fs.access(legacyRoutePath));

    const htaccess = await fs.readFile(
      path.resolve(process.cwd(), "public/.htaccess"),
      "utf8"
    );
    assert.ok(htaccess.includes("ErrorDocument 404 /404.html"));
    assert.ok(htaccess.includes("Strict-Transport-Security"));
    assert.ok(htaccess.includes("X-Frame-Options"));
    assert.ok(htaccess.includes("X-Content-Type-Options"));
    assert.ok(htaccess.includes("must-revalidate"));
    assert.ok(htaccess.includes("immutable"));
    assert.ok(htaccess.includes("%{DOCUMENT_ROOT}/$1.html -f"));
    assert.match(
      htaccess,
      /RewriteCond %\{REQUEST_FILENAME\} !-f\s*\n\s*RewriteCond %\{DOCUMENT_ROOT\}\/\$1\.html -f\s*\n\s*RewriteRule \^\(\.\+\?\)\/\?\$ \$1\.html \[L\]/
    );
    assert.equal(htaccess.includes("RewriteCond %{REQUEST_FILENAME} !-d"), false);
  });

  test("4. Public inquiry endpoint resolver and ContactFormSection mappers align with Payload /api/inquiries", () => {
    assert.equal(
      getPublicInquiryEndpoint("https://cms.talentwavedigital.com/api/inquiries/"),
      "https://cms.talentwavedigital.com/api/inquiries"
    );

    const payload = buildCmsInquiryPayload({
      name: "  Meera Krishnan  ",
      phone: " +91 98200 12345 ",
      email: "  ",
      company: " Kinetik Systems ",
      service: "Performance Marketing",
      budget: "₹50,000–₹1,00,000",
      message: " Looking to scale qualified pipeline with attribution transparency. ",
      honeypot: "",
    });

    assert.equal(payload.name, "Meera Krishnan");
    assert.equal(payload.phone, "+91 98200 12345");
    assert.equal(payload.email, undefined);
    assert.equal(payload.company, "Kinetik Systems");
    assert.equal(payload.service, "Performance Marketing");
    assert.equal(payload.budget, "₹50,000–₹1,00,000");
    assert.equal(payload.subject, "Performance Marketing Inquiry — Meera Krishnan");
    assert.equal(payload.sourcePage, "/contact");
    assert.equal(payload.honeypot, "");

    const payloadErr = extractCmsInquiryError(400, {
      errors: [{ message: "Please provide a valid phone number." }],
    });
    assert.equal(payloadErr.message, "Please provide a valid phone number.");

    const rateErr = extractCmsInquiryError(429, {
      errors: [{ message: "Too many inquiries submitted." }],
    });
    assert.ok(rateErr.message.includes("Too many inquiries"));
  });

  test("5. Deterministic build fails fast in strict CMS mode when CMS is unreachable or secret NEXT_PUBLIC_* env exists", async () => {
    await assert.rejects(
      () =>
        runDeterministicStaticBuild({
          skipNextBuild: true,
          env: {
            NODE_ENV: "production",
            CMS_INTEGRATION_ENABLED: "true",
            CMS_ALLOW_STATIC_FALLBACK: "false",
            CMS_API_URL: "https://cms.talentwavedigital.com/api",
            NEXT_PUBLIC_CMS_URL: "https://cms.talentwavedigital.com",
          },
          fetchFn: async () => new Response("Service Unavailable", { status: 503 }),
        }),
      /CMS health check failed/
    );

    await assert.rejects(
      () =>
        runDeterministicStaticBuild({
          skipNextBuild: true,
          env: {
            NODE_ENV: "production",
            CMS_INTEGRATION_ENABLED: "false",
            CMS_ALLOW_STATIC_FALLBACK: "true",
            NEXT_PUBLIC_PAYLOAD_SECRET: "leaked",
          },
        }),
      /Forbidden sensitive variable/
    );
  });

  test("6. validateOutDirectory enforces HTML/SEO/media/secret invariants and rejects drafts or broken assets", async () => {
    const tmpOut = await fs.mkdtemp(path.join(os.tmpdir(), "tw-out-test-"));
    try {
      await fs.mkdir(path.join(tmpOut, "services"), { recursive: true });
      await fs.mkdir(path.join(tmpOut, "blog"), { recursive: true });
      await fs.mkdir(path.join(tmpOut, "cms-media"), { recursive: true });
      await fs.mkdir(path.join(tmpOut, "_next/static/chunks"), { recursive: true });

      await fs.writeFile(path.join(tmpOut, "cms-media/logo.png"), "png-bytes");
      await fs.writeFile(path.join(tmpOut, ".htaccess"), "ErrorDocument 404 /404.html");
      await fs.writeFile(
        path.join(tmpOut, "robots.txt"),
        "User-agent: *\nAllow: /\nSitemap: https://talentwavedigital.com/sitemap.xml\n"
      );
      await fs.writeFile(
        path.join(tmpOut, "sitemap.xml"),
        "<urlset><url><loc>https://talentwavedigital.com/services/google-ads</loc></url><url><loc>https://talentwavedigital.com/blog/sample-post</loc></url></urlset>"
      );

      const validHtml = (canonical: string) =>
        `<!doctype html><html><head><link rel="canonical" href="${canonical}" /></head><body><img src="/cms-media/logo.png" /><script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Talentwave Digital","url":"https://talentwavedigital.com"}</script></body></html>`;

      for (const file of [
        "index.html",
        "404.html",
        "about.html",
        "services.html",
        "blog.html",
        "contact.html",
        "privacy-policy.html",
        "terms.html",
        "services/google-ads.html",
        "blog/sample-post.html",
      ]) {
        await fs.writeFile(
          path.join(tmpOut, file),
          validHtml("https://talentwavedigital.com")
        );
      }
      await fs.writeFile(
        path.join(tmpOut, "_next/static/chunks/main.js"),
        "console.log('https://cms.talentwavedigital.com/api/inquiries');"
      );

      const summary = await validateOutDirectory({
        outDir: tmpOut,
        expectedServiceSlugs: ["google-ads"],
        expectedArticleSlugs: ["sample-post"],
      });
      assert.equal(summary.totalHtmlFiles, 10);
      assert.equal(summary.jsonLdScriptsValidated, 10);

      // Injecting a draft HTML page must fail validation
      await fs.writeFile(
        path.join(tmpOut, "blog/internal-market-architecture-draft-only.html"),
        validHtml("https://talentwavedigital.com/blog/draft")
      );
      await assert.rejects(
        () =>
          validateOutDirectory({
            outDir: tmpOut,
            expectedServiceSlugs: ["google-ads"],
            expectedArticleSlugs: ["sample-post"],
          }),
        /Draft article leaked/
      );
      await fs.rm(
        path.join(tmpOut, "blog/internal-market-architecture-draft-only.html")
      );

      // Injecting legacy /api/contact into a JS chunk must fail validation
      await fs.writeFile(
        path.join(tmpOut, "_next/static/chunks/main.js"),
        "fetch('/api/contact')"
      );
      await assert.rejects(
        () =>
          validateOutDirectory({
            outDir: tmpOut,
            expectedServiceSlugs: ["google-ads"],
            expectedArticleSlugs: ["sample-post"],
          }),
        /Forbidden pattern/
      );
    } finally {
      await fs.rm(tmpOut, { recursive: true, force: true });
    }
  });

  test("7. Failed build preserves previously valid out/ artifacts untouched via rollback backup", async () => {
    const tmpProject = await fs.mkdtemp(path.join(os.tmpdir(), "tw-atomic-"));
    try {
      await fs.mkdir(path.join(tmpProject, "src/lib/cms"), { recursive: true });
      await fs.mkdir(path.join(tmpProject, "out"), { recursive: true });
      await fs.writeFile(
        path.join(tmpProject, "src/lib/cms/media-manifest.json"),
        JSON.stringify({ syncedAt: null, entries: {} })
      );
      await fs.writeFile(path.join(tmpProject, "out/index.html"), "PREVIOUS_VALID_RELEASE");

      await assert.rejects(
        () =>
          runDeterministicStaticBuild({
            projectRoot: tmpProject,
            env: {
              NODE_ENV: "production",
              CMS_INTEGRATION_ENABLED: "false",
              CMS_ALLOW_STATIC_FALLBACK: "true",
            },
            nextBuildRunner: async (root) => {
              await fs.mkdir(path.join(root, "out"), { recursive: true });
              await fs.writeFile(path.join(root, "out/index.html"), "CORRUPTED_PARTIAL_BUILD");
              throw new Error("Simulated build failure");
            },
          }),
        /Simulated build failure/
      );

      // Previous out/ artifact must remain intact
      const restored = await fs.readFile(path.join(tmpProject, "out/index.html"), "utf8");
      assert.equal(restored, "PREVIOUS_VALID_RELEASE");
      await assert.rejects(() => fs.access(path.join(tmpProject, ".out-rollback-backup")));

      const manifest = await generateBuildManifest(path.join(tmpProject, "out"));
      assert.equal(manifest.totalFiles, 1);
      assert.equal(manifest.files[0]?.path, "index.html");
    } finally {
      await fs.rm(tmpProject, { recursive: true, force: true });
    }
  });
});
