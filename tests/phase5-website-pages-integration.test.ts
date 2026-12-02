import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test, { describe } from "node:test";
import {
  DEFAULT_ISOLATED_STAGING_DIR,
  resolveStagingDeployConfig,
  StagingTargetValidationError,
  validateStagingTargetPath,
} from "../scripts/deploy-target-guard";
import {
  cmsPageSchema,
  findPageBlock,
  findPageBlocksByType,
  getPageBySlugFromSource,
  getPagesCatalogFromSource,
  mapCmsPageToViewModel,
  mapCmsWebsiteSettingsToSiteConfig,
  type CmsRuntimeConfig,
} from "../src/lib/cms";
import { buildPageMetadata } from "../src/lib/seo/metadata";
import sitemap from "../src/app/sitemap";
import { buildCmsInquiryPayload } from "../src/components/contact/contact-form-section";

const CMS_ENABLED_STRICT: CmsRuntimeConfig = {
  enabled: true,
  allowStaticFallback: false,
  apiBaseUrl: "https://cms.example.invalid/api",
  cmsOrigin: "https://cms.example.invalid",
  requestTimeoutMs: 2500,
};

const CMS_ENABLED_FALLBACK: CmsRuntimeConfig = {
  ...CMS_ENABLED_STRICT,
  allowStaticFallback: true,
};

const CMS_DISABLED: CmsRuntimeConfig = {
  enabled: false,
  allowStaticFallback: true,
  apiBaseUrl: "http://localhost:3001/api",
  cmsOrigin: "http://localhost:3001",
  requestTimeoutMs: 2500,
};

function makeMinimalLexical(text: string) {
  return {
    root: {
      type: "root",
      direction: "ltr" as const,
      format: "" as const,
      indent: 0,
      version: 1,
      children: [
        {
          type: "paragraph",
          version: 1,
          direction: "ltr" as const,
          format: "" as const,
          indent: 0,
          textFormat: 0,
          children: [
            {
              type: "text",
              text,
              version: 1,
              format: 0,
              detail: 0,
              mode: "normal",
              style: "",
            },
          ],
        },
      ],
    },
  };
}

describe("Talentwave Digital — Phase 5 Website Pages Integration & Publishing Workflow", () => {
  test("1. cmsPageSchema validates all 12 modular blocks, heroConfig, legalMeta, and Twitter SEO metadata", () => {
    const sample = {
      id: "page-all-blocks",
      title: "Architecture Verification Page",
      slug: "about",
      pageTemplate: "about",
      summary: "Summary text",
      heroConfig: {
        topTag: "TAG",
        leftWord: "DIFFERENT",
        rightWord: "GROWTH",
      },
      legalMeta: {
        badgeLabel: "LEGAL ARCHITECTURE",
        lastUpdatedLabel: "November 21, 2026",
        effectiveDateLabel: "November 2026",
        showContactCard: true,
      },
      content: makeMinimalLexical("Legal body paragraph."),
      sections: [
        { blockType: "heroSection", heading: "Hero" },
        { blockType: "richContent", body: makeMinimalLexical("Rich text") },
        { blockType: "featureGrid", layoutVariant: "pillars-3", sectionTitle: "Pillars", items: [] },
        { blockType: "processSteps", layoutVariant: "timeline", sectionTitle: "Steps", steps: [] },
        { blockType: "comparisonTable", heading: "Comparison", rows: [] },
        { blockType: "principleRows", heading: "Principles", items: [] },
        { blockType: "caseShowcase", heading: "Work", cases: [] },
        { blockType: "faqSection", sectionTitle: "FAQ", faqs: [] },
        { blockType: "mediaShowcase", title: "Media", media: "media-id-1" },
        { blockType: "callToAction", heading: "CTA", buttonLabel: "Contact", buttonHref: "/contact" },
        { blockType: "newsletterSection", heading: "Newsletter", isSubscriptionEnabled: false },
        { blockType: "contactFormSection", heading: "Form", formTitle: "Tell us" },
      ],
      editorialStatus: "published",
      _status: "published",
      updatedAt: "2026-12-02T09:00:00.000Z",
      seo: {
        seoTitle: "SEO Title Override",
        metaDescription: "Meta Description Override",
        canonicalUrl: "https://talentwavedigital.com/about",
        twitterTitle: "Twitter Title Override",
        twitterDescription: "Twitter Description Override",
        robots: { noIndex: false, noFollow: false },
      },
    };

    const parsed = cmsPageSchema.parse(sample);
    assert.equal(parsed.sections?.length, 12);

    const mapped = mapCmsPageToViewModel(parsed);
    assert.equal(mapped.isPublished, true);
    assert.equal(findPageBlocksByType(mapped, "heroSection").length, 1);
    assert.equal(findPageBlock(mapped, "newsletterSection")?.isSubscriptionEnabled, false);
    assert.equal(findPageBlock(mapped, "caseShowcase")?.cases?.length, 0);
  });

  test("2. getPageBySlugFromSource supports CMS fetching, draft filtering, and dual-safe static fallback", async () => {
    const disabledRes = await getPageBySlugFromSource("home", {
      config: CMS_DISABLED,
    });
    assert.equal(disabledRes.source, "static");
    assert.equal(disabledRes.page, null);

    const validPagePayload = {
      docs: [
        {
          id: "home-id",
          title: "Homepage",
          slug: "home",
          pageTemplate: "home",
          summary: "Home summary",
          heroConfig: {
            leftWord: "DIFFERENT",
            rightWord: "GROWTH",
            ctaLabel: "START A PROJECT",
            ctaHref: "/contact",
          },
          sections: [],
          editorialStatus: "published",
          _status: "published",
          seo: {
            seoTitle: "CMS Home Title",
            twitterTitle: "CMS Home Twitter",
          },
        },
      ],
      totalDocs: 1,
      limit: 1,
      totalPages: 1,
    };

    const cmsRes = await getPageBySlugFromSource("home", {
      config: CMS_ENABLED_STRICT,
      fetchFn: async (input) => {
        const url = new URL(String(input));
        assert.equal(url.searchParams.get("depth"), "0");
        assert.equal(url.searchParams.get("where[slug][equals]"), "home");
        return new Response(JSON.stringify(validPagePayload), { status: 200 });
      },
    });
    assert.equal(cmsRes.source, "cms");
    assert.equal(cmsRes.page?.seoMeta?.seoTitle, "CMS Home Title");
    assert.equal(cmsRes.page?.heroConfig?.leftWord, "DIFFERENT");

    // Draft-only payloads must be discarded cleanly even if returned
    const draftOnlyRes = await getPageBySlugFromSource("about", {
      config: CMS_ENABLED_STRICT,
      fetchFn: async () =>
        new Response(
          JSON.stringify({
            docs: [
              {
                id: "draft-1",
                title: "About Draft",
                slug: "about",
                pageTemplate: "about",
                editorialStatus: "draft",
                _status: "draft",
              },
            ],
            totalDocs: 1,
            limit: 1,
            totalPages: 1,
          }),
          { status: 200 }
        ),
    });
    assert.equal(draftOnlyRes.source, "cms");
    assert.equal(draftOnlyRes.page, null);

    // Fallback succeeds when allowStaticFallback=true, fails strictly when false
    const fallbackRes = await getPagesCatalogFromSource({
      config: CMS_ENABLED_FALLBACK,
      fetchFn: async () => {
        throw new Error("Simulated network outage");
      },
    });
    assert.equal(fallbackRes.source, "static");
    assert.deepEqual(fallbackRes.pages, []);

    await assert.rejects(() =>
      getPageBySlugFromSource("home", {
        config: CMS_ENABLED_STRICT,
        fetchFn: async () => {
          throw new Error("Simulated network outage");
        },
      })
    );
  });

  test("3. buildPageMetadata uses CMS SEO + Twitter fields and preserves canonical + robots rules", () => {
    const siteCfg = mapCmsWebsiteSettingsToSiteConfig(
      { websiteName: "Talentwave Digital" },
      "https://cms.example.invalid"
    );

    const cmsPage = mapCmsPageToViewModel(
      cmsPageSchema.parse({
        id: "privacy-id",
        title: "Privacy Policy",
        slug: "privacy-policy",
        pageTemplate: "legal",
        summary: "Summary fallback",
        editorialStatus: "published",
        _status: "published",
        seo: {
          seoTitle: "CMS Privacy Policy — Talentwave Digital",
          metaDescription: "CMS Privacy description.",
          twitterTitle: "Privacy X Card",
          twitterDescription: "Privacy X Desc",
          robots: { noIndex: true, noFollow: false },
        },
      })
    );

    const metadata = buildPageMetadata(cmsPage, siteCfg, {
      pathname: "/privacy-policy",
      cmsOrigin: "https://cms.example.invalid",
      fallbackTitle: "Fallback Privacy Title",
      fallbackDescription: "Fallback Privacy Desc",
    });

    assert.equal(metadata.title, "CMS Privacy Policy — Talentwave Digital");
    assert.equal(metadata.description, "CMS Privacy description.");
    assert.equal(
      metadata.alternates?.canonical,
      "https://talentwavedigital.com/privacy-policy"
    );
    assert.deepEqual(metadata.robots, { index: false, follow: true });
    assert.equal(metadata.twitter?.title, "Privacy X Card");
    assert.equal(metadata.twitter?.description, "Privacy X Desc");

    const fallbackMetadata = buildPageMetadata(null, siteCfg, {
      pathname: "/about",
      cmsOrigin: "https://cms.example.invalid",
      fallbackTitle: "Fallback About",
      fallbackDescription: "Fallback About Desc",
    });
    assert.equal(fallbackMetadata.title, "Fallback About");
    assert.equal(fallbackMetadata.description, "Fallback About Desc");
    assert.deepEqual(fallbackMetadata.robots, { index: true, follow: true });
  });

  test("4. Core pages preserve static sitemap routes, inactive newsletter state, and contact payload contract", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    assert.ok(urls.includes("https://talentwavedigital.com"));
    assert.ok(urls.includes("https://talentwavedigital.com/about"));
    assert.ok(urls.includes("https://talentwavedigital.com/services"));
    assert.ok(urls.includes("https://talentwavedigital.com/blog"));
    assert.ok(urls.includes("https://talentwavedigital.com/contact"));
    assert.ok(urls.includes("https://talentwavedigital.com/privacy-policy"));
    assert.ok(urls.includes("https://talentwavedigital.com/terms"));
    assert.equal(
      urls.some((u) => u.includes("/hero-concepts")),
      false
    );

    const newsletterSource = await fs.readFile(
      path.resolve(process.cwd(), "src/components/blog/blog-newsletter.tsx"),
      "utf8"
    );
    assert.equal(newsletterSource.includes("Subscription Staged Successfully"), false);
    assert.ok(newsletterSource.includes("disabled"));

    const inquiry = buildCmsInquiryPayload({
      name: "Jordan Taylor",
      phone: "+91 98765 43210",
      email: "jordan@example.com",
      company: "Acme Corp",
      service: "SEO & Search Growth",
      budget: "₹50,000–₹1,00,000",
      message: "Looking for structured SEO growth strategy.",
      honeypot: "",
    });
    assert.equal(inquiry.name, "Jordan Taylor");
    assert.equal(inquiry.phone, "+91 98765 43210");
    assert.equal(inquiry.sourcePage, "/contact");
  });

  test("5. GitHub Actions publish workflow enforces isolated staging, zero rsync --delete, and disabled-by-default flags", async () => {
    const workflowPath = path.resolve(
      process.cwd(),
      ".github/workflows/publish-static-site.yml"
    );
    const yaml = await fs.readFile(workflowPath, "utf8");
    assert.ok(yaml.includes("workflow_dispatch:"));
    assert.ok(yaml.includes("repository_dispatch:"));
    assert.ok(yaml.includes("types: [cms_publish]"));
    assert.equal(/^\s*push:/m.test(yaml), false);
    assert.ok(yaml.includes("cancel-in-progress: false"));
    assert.ok(yaml.includes("vars.ENABLE_AUTO_PUBLISH == 'true'"));
    assert.ok(yaml.includes("vars.ENABLE_HOSTINGER_DEPLOY == 'true'"));
    assert.ok(yaml.includes("domains/talentwavedigital.com/nextjs-staging-preview"));
    assert.ok(yaml.includes("scripts/deploy-target-guard.ts"));
    assert.equal(/\brsync\b[^\n]*--delete\b/.test(yaml), false);
    assert.equal(yaml.includes("HOSTINGER_DOMAIN_DIR"), false);
    assert.ok(yaml.includes("npm run build:prod"));

    const defaultCfg = resolveStagingDeployConfig({
      rawStagingTarget: undefined,
    });
    assert.equal(defaultCfg.stagingDeployEnabled, false);
    assert.equal(defaultCfg.autoPublishEnabled, false);
    assert.equal(defaultCfg.paths.stagingRoot, DEFAULT_ISOLATED_STAGING_DIR);
  });

  test("6. Staging path guard rejects WordPress public_html, traversal, empty, and malformed paths while accepting isolated staging targets", () => {
    const valid = validateStagingTargetPath(DEFAULT_ISOLATED_STAGING_DIR);
    assert.equal(valid.stagingRoot, DEFAULT_ISOLATED_STAGING_DIR);
    assert.equal(
      valid.currentDir,
      "domains/talentwavedigital.com/nextjs-staging-preview/current"
    );
    assert.equal(
      valid.rollbackDir,
      "domains/talentwavedigital.com/nextjs-staging-preview/rollback"
    );

    const customValid = validateStagingTargetPath(
      "domains/talentwavedigital.com/preview-build/site"
    );
    assert.equal(
      customValid.stagingRoot,
      "domains/talentwavedigital.com/preview-build/site"
    );

    const rejectedCases: Array<{ label: string; input: unknown }> = [
      { label: "WordPress public_html full", input: "domains/talentwavedigital.com/public_html" },
      { label: "WordPress public_html subpath", input: "domains/talentwavedigital.com/public_html/preview" },
      { label: "Bare public_html", input: "public_html" },
      { label: "WordPress wp-content", input: "domains/talentwavedigital.com/wp-content/staging" },
      { label: "WordPress wp-admin", input: "domains/talentwavedigital.com/wp-admin" },
      { label: "Parent domain root", input: "domains/talentwavedigital.com" },
      { label: "Parent domains folder", input: "domains" },
      { label: "Wrong domain", input: "domains/otherdomain.com/staging" },
      { label: "Unlabelled non-staging dir", input: "domains/talentwavedigital.com/website" },
      { label: "Empty string", input: "" },
      { label: "Whitespace string", input: "   " },
      { label: "Leading slash", input: "/domains/talentwavedigital.com/nextjs-staging-preview" },
      { label: "Trailing slash", input: "domains/talentwavedigital.com/nextjs-staging-preview/" },
      { label: "Double slash", input: "domains/talentwavedigital.com//nextjs-staging-preview" },
      { label: "Dotdot traversal", input: "domains/talentwavedigital.com/staging/../public_html" },
      { label: "Dot segment", input: "domains/talentwavedigital.com/./nextjs-staging-preview" },
      { label: "Home tilde", input: "~/domains/talentwavedigital.com/nextjs-staging-preview" },
      { label: "Shell injection", input: "domains/talentwavedigital.com/staging;rm -rf" },
    ];

    for (const c of rejectedCases) {
      assert.throws(
        () => validateStagingTargetPath(c.input),
        StagingTargetValidationError,
        `Expected guard to reject ${c.label}`
      );
    }

    assert.throws(
      () =>
        resolveStagingDeployConfig({
          rawStagingTarget: "",
          enableHostingerDeploy: "true",
        }),
      StagingTargetValidationError
    );
  });

  test("7. Non-destructive staging promotion and rollback preserve live WordPress files and unrelated staging files", async () => {
    const tmpHome = await fs.mkdtemp(path.join(os.tmpdir(), "tw-staging-guard-"));
    try {
      const validated = validateStagingTargetPath(DEFAULT_ISOLATED_STAGING_DIR);
      const liveWpDir = path.join(tmpHome, validated.liveWordPressDir);
      const currentDir = path.join(tmpHome, validated.currentDir);
      const rollbackDir = path.join(tmpHome, validated.rollbackDir);
      const releaseDir = path.join(tmpHome, validated.releasesDir, "run-101");

      await fs.mkdir(path.join(liveWpDir, "wp-content"), { recursive: true });
      await fs.writeFile(path.join(liveWpDir, "wp-config.php"), "<?php // WP LIVE CONFIG", "utf8");
      await fs.writeFile(path.join(liveWpDir, "index.php"), "<?php // WP LIVE INDEX", "utf8");

      await fs.mkdir(currentDir, { recursive: true });
      await fs.mkdir(rollbackDir, { recursive: true });
      await fs.mkdir(releaseDir, { recursive: true });

      // Existing unrelated file + prior staging version in isolated current/
      await fs.writeFile(path.join(currentDir, "unrelated-verify.txt"), "keep-me", "utf8");
      await fs.writeFile(path.join(currentDir, "index.html"), "<html>v1</html>", "utf8");

      // New release payload
      await fs.writeFile(path.join(releaseDir, "index.html"), "<html>v2</html>", "utf8");

      // Staging rollback snapshot + promotion without --delete (matching workflow commands)
      execFileSync("rsync", ["-ac", `${currentDir}/`, `${rollbackDir}/`]);
      execFileSync("rsync", ["-ac", `${releaseDir}/`, `${currentDir}/`]);

      assert.equal(
        await fs.readFile(path.join(currentDir, "index.html"), "utf8"),
        "<html>v2</html>"
      );
      assert.equal(
        await fs.readFile(path.join(currentDir, "unrelated-verify.txt"), "utf8"),
        "keep-me"
      );
      // Rollback restores staging current to v1 while leaving unrelated files & WordPress untouched
      execFileSync("rsync", ["-ac", `${rollbackDir}/`, `${currentDir}/`]);
      assert.equal(
        await fs.readFile(path.join(currentDir, "index.html"), "utf8"),
        "<html>v1</html>"
      );
      assert.equal(
        await fs.readFile(path.join(currentDir, "unrelated-verify.txt"), "utf8"),
        "keep-me"
      );
      assert.equal(
        await fs.readFile(path.join(liveWpDir, "wp-config.php"), "utf8"),
        "<?php // WP LIVE CONFIG"
      );
      assert.equal(
        await fs.readFile(path.join(liveWpDir, "index.php"), "utf8"),
        "<?php // WP LIVE INDEX"
      );
    } finally {
      await fs.rm(tmpHome, { recursive: true, force: true });
    }
  });
});
