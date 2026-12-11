import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test, { describe } from "node:test";
import {
  computeStaleStaticHtmlCleanupPlan,
  normalizeSafeManifestRelativePath,
  StaleCleanupValidationError,
} from "../scripts/stale-static-cleanup";
import {
  DEFAULT_ISOLATED_STAGING_DIR,
  resolveStagingDeployConfig,
  StagingTargetValidationError,
  validateStagingTargetPath,
} from "../scripts/deploy-target-guard";
import {
  assertNoProtectedCollisionInArtifact,
  EXPECTED_HOSTINGER_SSH_FINGERPRINT,
  EXPECTED_PRODUCTION_PUBLIC_HTML,
  ProductionTargetValidationError,
  validateProductionTargetPath,
} from "../scripts/deploy-production-guard";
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

  test("5. GitHub Actions publish workflow enforces path-aware auto-deploy on main, PR validation-only, two-stage concurrency, host key pinning, stale cleanup, and zero destructive rsync", async () => {
    const workflowPath = path.resolve(
      process.cwd(),
      ".github/workflows/publish-static-site.yml"
    );
    const yaml = await fs.readFile(workflowPath, "utf8");
    assert.ok(/^\s*push:\s*\n\s*branches:\s*\n\s*-\s*main\b/m.test(yaml));
    assert.ok(/^\s*pull_request:\s*\n\s*branches:\s*\n\s*-\s*main\b/m.test(yaml));
    assert.ok(yaml.includes("- \"src/**\""));
    assert.ok(yaml.includes("- \"public/**\""));
    assert.ok(yaml.includes("workflow_dispatch:"));
    assert.ok(yaml.includes('default: "build-only"'));
    assert.ok(yaml.includes("repository_dispatch:"));
    assert.ok(yaml.includes("types: [cms_publish]"));
    assert.ok(yaml.includes("group: static-site-build-${{ github.ref }}"));
    assert.ok(yaml.includes("cancel-in-progress: true"));
    assert.ok(yaml.includes("hostinger-production-public-html"));
    assert.ok(yaml.includes("cancel-in-progress: false"));
    assert.ok(yaml.includes("vars.ENABLE_AUTO_PUBLISH == 'true'"));
    assert.ok(yaml.includes("vars.ENABLE_HOSTINGER_DEPLOY == 'true'"));
    assert.ok(yaml.includes("domains/talentwavedigital.com/nextjs-staging-preview"));
    assert.ok(yaml.includes("scripts/deploy-target-guard.ts"));
    assert.ok(yaml.includes("scripts/stale-static-cleanup.ts"));
    assert.ok(yaml.includes("talentwave-static-manifest"));
    assert.ok(yaml.includes("STALE_B64"));
    assert.ok(yaml.includes("STALE_PAYLOAD_B64"));
    assert.ok(yaml.includes("read -r -d '' rel_html"));
    assert.ok(yaml.includes("PROD_DIR_REAL=$(cd -P"));
    assert.ok(yaml.includes("Refusing symlink component in stale cleanup path"));
    assert.ok(yaml.includes("Refusing stale target resolving outside production directory"));
    assert.equal(yaml.includes("STALE_FILES[@]"), false);
    assert.ok(yaml.includes("wordpress-old/*|.private/*|.tmb/*|preview/*|cms/*"));
    assert.ok(yaml.includes("https://talentwavedigital.com${route}"));
    // Ensure stale cleanup executes BEFORE uploading next build-manifest.json
    const staleCmdIdx = yaml.indexOf("npx tsx scripts/stale-static-cleanup.ts");
    const manifestUploadIdx = yaml.indexOf("${HOSTINGER_SSH_USER}@${HOSTINGER_SSH_HOST}:${MANIFEST_REMOTE}");
    assert.ok(staleCmdIdx > 0 && manifestUploadIdx > staleCmdIdx);
    // Closing heredoc EOF must align at run-block column 1 (10 spaces in YAML) so bash parses it cleanly
    assert.equal(/\n {11,}EOF\r?\n/.test(yaml), false);
    assert.ok(yaml.includes("github.ref == 'refs/heads/main'"));
    assert.ok(yaml.includes("scripts/deploy-production-guard.ts"));
    assert.ok(yaml.includes(EXPECTED_PRODUCTION_PUBLIC_HTML));
    assert.ok(yaml.includes("steps.prod_guard.outputs.pinned_fingerprint"));
    assert.equal(EXPECTED_HOSTINGER_SSH_FINGERPRINT, "SHA256:CnxlXgFMF7SAg+lgm9pPtqwe5tfdmPCaF3F1b1wa62U");
    assert.ok(yaml.includes("StrictHostKeyChecking=yes"));
    assert.ok(yaml.includes("--exclude='/preview/'"));
    assert.ok(yaml.includes("--exclude='/wordpress-old/'"));
    assert.ok(yaml.includes("--exclude='/.private/'"));
    assert.ok(yaml.includes("--exclude='/.tmb/'"));
    assert.equal(/\brsync\b[\s\S]*?--delete\b/.test(yaml), false);
    assert.equal(/\brm\s+-rf\b/.test(yaml), false);
    assert.equal(yaml.includes("HOSTINGER_DOMAIN_DIR"), false);
    assert.ok(yaml.includes("npm run build:prod"));

    const defaultCfg = resolveStagingDeployConfig({
      rawStagingTarget: undefined,
    });
    assert.equal(defaultCfg.stagingDeployEnabled, false);
    assert.equal(defaultCfg.autoPublishEnabled, false);
    assert.equal(defaultCfg.paths.stagingRoot, DEFAULT_ISOLATED_STAGING_DIR);

    // Verify exact normalized `if:` expressions and evaluate them deterministically without dynamic code execution
    const extractJobIf = (jobName: string): string => {
      const match = yaml.match(
        new RegExp(`^  ${jobName}:[\\s\\S]*?^    if: >-[\\r\\n]+([\\s\\S]*?)(?=^    [a-z-]+:)`, "m")
      );
      assert.ok(match, `Could not extract if condition for job ${jobName}`);
      return match[1].replace(/\s+/g, " ").trim();
    };

    const prodIfExpr = extractJobIf("deploy-production");
    const stagingIfExpr = extractJobIf("deploy-isolated-staging");

    assert.equal(
      prodIfExpr,
      "github.ref == 'refs/heads/main' && ( github.event_name == 'push' || (github.event_name == 'repository_dispatch' && vars.ENABLE_AUTO_PUBLISH == 'true') || (github.event_name == 'workflow_dispatch' && inputs.deploy_target == 'production') )"
    );
    assert.equal(
      stagingIfExpr,
      "github.ref == 'refs/heads/main' && vars.ENABLE_HOSTINGER_DEPLOY == 'true' && github.event_name == 'workflow_dispatch' && inputs.deploy_target == 'stage-preview'"
    );

    const evalGhaIf = (
      expr: string,
      ctx: {
        ref: string;
        eventName: string;
        deployTarget?: string;
        enableHostingerDeploy?: string;
        enableAutoPublish?: string;
      }
    ): boolean => {
      const tokenMatches = expr.match(/&&|\|\||==|\(|\)|'[^']*'|[A-Za-z_][A-Za-z0-9_.]*/g) ?? [];
      assert.equal(
        tokenMatches.join("").replace(/\s+/g, ""),
        expr.replace(/\s+/g, ""),
        `Unexpected characters in workflow expression: ${expr}`
      );
      let idx = 0;

      const resolveAtom = (token: string): string => {
        if (token.startsWith("'") && token.endsWith("'")) {
          return token.slice(1, -1);
        }
        switch (token) {
          case "github.ref":
            return ctx.ref;
          case "github.event_name":
            return ctx.eventName;
          case "inputs.deploy_target":
            return ctx.deployTarget ?? "";
          case "vars.ENABLE_HOSTINGER_DEPLOY":
            return ctx.enableHostingerDeploy ?? "";
          case "vars.ENABLE_AUTO_PUBLISH":
            return ctx.enableAutoPublish ?? "";
          default:
            throw new Error(`Unsupported workflow expression identifier: ${token}`);
        }
      };

      const parsePrimary = (): boolean => {
        if (tokenMatches[idx] === "(") {
          idx += 1;
          const inner = parseOr();
          assert.equal(tokenMatches[idx], ")", "Expected closing parenthesis");
          idx += 1;
          return inner;
        }
        const lhs = resolveAtom(tokenMatches[idx++] ?? "");
        assert.equal(tokenMatches[idx++], "==", "Expected equality operator");
        const rhs = resolveAtom(tokenMatches[idx++] ?? "");
        return lhs === rhs;
      };

      const parseAnd = (): boolean => {
        let value = parsePrimary();
        while (tokenMatches[idx] === "&&") {
          idx += 1;
          const right = parsePrimary();
          value = value && right;
        }
        return value;
      };

      const parseOr = (): boolean => {
        let value = parseAnd();
        while (tokenMatches[idx] === "||") {
          idx += 1;
          const right = parseAnd();
          value = value || right;
        }
        return value;
      };

      const result = parseOr();
      assert.equal(idx, tokenMatches.length, "Unexpected trailing tokens in workflow expression");
      return result;
    };

    // 1. Push to main (matching main-site paths) automatically deploys production ONLY (never staging)
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/heads/main", eventName: "push" }), true);
    assert.equal(evalGhaIf(stagingIfExpr, { ref: "refs/heads/main", eventName: "push", enableHostingerDeploy: "true" }), false);

    // 2. Pull requests & pushes to non-main branches NEVER deploy to production or staging
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/heads/main", eventName: "pull_request" }), false);
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/heads/feature-test", eventName: "push" }), false);
    assert.equal(evalGhaIf(stagingIfExpr, { ref: "refs/heads/main", eventName: "pull_request", enableHostingerDeploy: "true" }), false);

    // 3. Manual production deploy allowed ONLY on main + deploy_target == 'production'
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/heads/main", eventName: "workflow_dispatch", deployTarget: "production" }), true);
    assert.equal(evalGhaIf(stagingIfExpr, { ref: "refs/heads/main", eventName: "workflow_dispatch", deployTarget: "production", enableHostingerDeploy: "true" }), false);

    // 4. Manual production deploy from ANY non-main branch is skipped
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/heads/feature-test", eventName: "workflow_dispatch", deployTarget: "production" }), false);
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/tags/v1.0.0", eventName: "workflow_dispatch", deployTarget: "production" }), false);

    // 5. Manual build-only NEVER deploys to production or staging (even on main)
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/heads/main", eventName: "workflow_dispatch", deployTarget: "build-only" }), false);
    assert.equal(evalGhaIf(stagingIfExpr, { ref: "refs/heads/main", eventName: "workflow_dispatch", deployTarget: "build-only", enableHostingerDeploy: "true" }), false);

    // 6. Manual stage-preview uses isolated staging only (never production)
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/heads/main", eventName: "workflow_dispatch", deployTarget: "stage-preview" }), false);
    assert.equal(evalGhaIf(stagingIfExpr, { ref: "refs/heads/main", eventName: "workflow_dispatch", deployTarget: "stage-preview", enableHostingerDeploy: "true" }), true);
    assert.equal(evalGhaIf(stagingIfExpr, { ref: "refs/heads/main", eventName: "workflow_dispatch", deployTarget: "stage-preview", enableHostingerDeploy: "false" }), false);

    // 7. CMS repository_dispatch deploys production ONLY when ENABLE_AUTO_PUBLISH == 'true' (never staging)
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/heads/main", eventName: "repository_dispatch", enableAutoPublish: "true" }), true);
    assert.equal(evalGhaIf(prodIfExpr, { ref: "refs/heads/main", eventName: "repository_dispatch", enableAutoPublish: "false" }), false);
    assert.equal(evalGhaIf(stagingIfExpr, { ref: "refs/heads/main", eventName: "repository_dispatch", enableHostingerDeploy: "true" }), false);
  });

  test("5b. Main website SSH stale cleanup Base64+NUL transfer preserves spaces cleanly and fails closed on shell-special, traversal, symlink, and protected paths", async () => {
    const workflowPath = path.join(process.cwd(), ".github/workflows/publish-static-site.yml");
    const yaml = await fs.readFile(workflowPath, "utf8");

    const encoderMatch = yaml.match(/STALE_B64=\$\(node -e '([\s\S]*?)\r?\n {12}'\)/);
    assert.ok(encoderMatch, "Could not extract runner STALE_B64 Node encoder from publish-static-site.yml");
    const nodeEncoderCode = encoderMatch[1];

    const remoteMatch = yaml.match(
      /bash -s -- "\$\{PROD_TARGET_ABS\}" "\$\{STALE_B64\}" <<'EOF'\r?\n([\s\S]*?)\r?\n {10}EOF/
    );
    assert.ok(remoteMatch, "Could not extract remote bash stale cleanup script from publish-static-site.yml");
    const remoteScript = remoteMatch[1].replace(/^ {16}/gm, "");

    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-ssh-stale-"));
    try {
      const prodDir = path.join(tmpDir, "prod");
      await fs.mkdir(path.join(prodDir, "blog"), { recursive: true });
      await fs.mkdir(path.join(prodDir, "services"), { recursive: true });
      await fs.mkdir(path.join(prodDir, "campaigns/2026/winter"), { recursive: true });
      await fs.mkdir(path.join(prodDir, "wordpress-old"), { recursive: true });
      await fs.mkdir(path.join(prodDir, ".private"), { recursive: true });
      await fs.mkdir(path.join(prodDir, ".tmb"), { recursive: true });
      await fs.mkdir(path.join(prodDir, "preview"), { recursive: true });
      await fs.mkdir(path.join(prodDir, "cms"), { recursive: true });

      const keepFiles = [
        "index.html",
        "404.html",
        "blog/my.html",
        "blog/post.html",
        "campaigns/2026/winter/live.html",
        "wordpress-old/index.html",
        ".private/secret.html",
        ".tmb/thumb.html",
        "preview/stage.html",
        "cms/admin.html",
      ];
      const staleFiles = [
        "blog/my archived post.html",
        "services/old-service.html",
        "campaigns/2026/winter/retired.html",
        "campaigns/2026/winter offer.html",
      ];

      for (const rel of [...keepFiles, ...staleFiles]) {
        await fs.writeFile(path.join(prodDir, rel), `<html>${rel}</html>`, "utf8");
      }

      // 1. Filenames with spaces transfer without word-splitting and delete ONLY exact targets
      const planPath = path.join(tmpDir, "stale-cleanup-plan.json");
      await fs.writeFile(
        planPath,
        JSON.stringify({ status: "ready", staleHtmlFiles: staleFiles }),
        "utf8"
      );
      const encodeRes = spawnSync(process.execPath, ["-e", nodeEncoderCode], {
        cwd: tmpDir,
        encoding: "utf8",
      });
      assert.equal(encodeRes.status, 0, encodeRes.stderr);
      const encodedB64 = encodeRes.stdout.trim();
      assert.match(encodedB64, /^[A-Za-z0-9+/=]+$/);

      const remoteRes = spawnSync("bash", ["-s", "--", prodDir, encodedB64], {
        input: remoteScript,
        cwd: tmpDir,
        encoding: "utf8",
      });
      assert.equal(remoteRes.status, 0, remoteRes.stderr);

      for (const removed of staleFiles) {
        await assert.rejects(() => fs.access(path.join(prodDir, removed)));
      }
      for (const kept of keepFiles) {
        await fs.access(path.join(prodDir, kept));
      }

      // 2. Shell-special chars, traversal, absolute paths, and protected dirs fail closed on BOTH runner encoder and remote decoder
      const outsideFile = path.join(tmpDir, "outside.html");
      await fs.writeFile(outsideFile, "outside", "utf8");

      const unsafePaths = [
        "blog/bad$(touch injected).html",
        "blog/bad;touch injected;.html",
        "blog/bad`touch injected`.html",
        "blog/bad'quote.html",
        'blog/bad"dquote.html',
        "../outside.html",
        "blog/../../outside.html",
        "/etc/passwd.html",
        "wordpress-old/index.html",
        ".private/secret.html",
        ".tmb/thumb.html",
        "preview/stage.html",
        "cms/admin.html",
        "index.html",
        "404.html",
      ];

      for (const unsafeRel of unsafePaths) {
        await fs.writeFile(
          planPath,
          JSON.stringify({ status: "ready", staleHtmlFiles: [unsafeRel] }),
          "utf8"
        );
        const badEncode = spawnSync(process.execPath, ["-e", nodeEncoderCode], {
          cwd: tmpDir,
          encoding: "utf8",
        });
        assert.notEqual(badEncode.status, 0, `Runner encoder must reject: ${unsafeRel}`);

        const forgedB64 = Buffer.from(`${unsafeRel}\0`, "utf8").toString("base64");
        const badRemote = spawnSync("bash", ["-s", "--", prodDir, forgedB64], {
          input: remoteScript,
          cwd: tmpDir,
          encoding: "utf8",
        });
        assert.notEqual(badRemote.status, 0, `Remote decoder must reject: ${unsafeRel}`);
        await assert.rejects(() => fs.access(path.join(tmpDir, "injected")));
        await fs.access(outsideFile);
        for (const kept of keepFiles) {
          await fs.access(path.join(prodDir, kept));
        }
      }

      // 3. Symlinked final file, parent directory symlink pointing outside prodDir, and symlinked prodDir ALL fail closed
      await fs.symlink(outsideFile, path.join(prodDir, "blog/sym.html"));
      const symB64 = Buffer.from("blog/sym.html\0", "utf8").toString("base64");
      const symRemote = spawnSync("bash", ["-s", "--", prodDir, symB64], {
        input: remoteScript,
        cwd: tmpDir,
        encoding: "utf8",
      });
      assert.notEqual(symRemote.status, 0, "Remote decoder must refuse final-file symlink deletion");
      await fs.access(outsideFile);

      const outsideDir = path.join(tmpDir, "outside-dir");
      await fs.mkdir(path.join(outsideDir, "winter"), { recursive: true });
      const outsideNestedFile = path.join(outsideDir, "target.html");
      const outsideDeepFile = path.join(outsideDir, "winter/deep-target.html");
      await fs.writeFile(outsideNestedFile, "outside dir file", "utf8");
      await fs.writeFile(outsideDeepFile, "outside deep dir file", "utf8");

      // Direct parent directory symlink pointing outside prodDir
      await fs.symlink(outsideDir, path.join(prodDir, "symlink-parent"));
      const parentSymB64 = Buffer.from("symlink-parent/target.html\0", "utf8").toString("base64");
      const parentSymRemote = spawnSync("bash", ["-s", "--", prodDir, parentSymB64], {
        input: remoteScript,
        cwd: tmpDir,
        encoding: "utf8",
      });
      assert.notEqual(parentSymRemote.status, 0, "Remote decoder must refuse direct parent-directory symlink");
      assert.match(parentSymRemote.stderr, /Refusing symlink component/);
      await fs.access(outsideNestedFile);

      // Nested intermediate parent component symlink pointing outside prodDir
      await fs.symlink(outsideDir, path.join(prodDir, "campaigns/symlink-sub"));
      const nestedParentSymB64 = Buffer.from(
        "campaigns/symlink-sub/winter/deep-target.html\0",
        "utf8"
      ).toString("base64");
      const nestedParentSymRemote = spawnSync("bash", ["-s", "--", prodDir, nestedParentSymB64], {
        input: remoteScript,
        cwd: tmpDir,
        encoding: "utf8",
      });
      assert.notEqual(
        nestedParentSymRemote.status,
        0,
        "Remote decoder must refuse intermediate parent-directory symlink"
      );
      assert.match(nestedParentSymRemote.stderr, /Refusing symlink component/);
      await fs.access(outsideDeepFile);

      // Symlinked PROD_DIR itself fails closed
      const prodSymlink = path.join(tmpDir, "prod-symlink");
      await fs.symlink(outsideDir, prodSymlink);
      const prodSymRemote = spawnSync(
        "bash",
        ["-s", "--", prodSymlink, Buffer.from("target.html\0", "utf8").toString("base64")],
        {
          input: remoteScript,
          cwd: tmpDir,
          encoding: "utf8",
        }
      );
      assert.notEqual(prodSymRemote.status, 0, "Remote decoder must refuse symlinked PROD_DIR");
      await fs.access(outsideNestedFile);

      // 4. stale-static-cleanup.ts keeps spaces non-splittable & rejects shell-special/traversal fail-closed
      assert.throws(() => normalizeSafeManifestRelativePath("bad$(id).html"), StaleCleanupValidationError);
      assert.throws(() => normalizeSafeManifestRelativePath("../outside.html"), StaleCleanupValidationError);
      const spacedPlan = await computeStaleStaticHtmlCleanupPlan({
        previousManifest: { files: [{ path: "blog/my archived post.html" }, { path: "index.html" }] },
        nextManifest: { files: [{ path: "index.html" }] },
      });
      assert.deepEqual(spacedPlan.staleHtmlFiles, []);
      assert.deepEqual(spacedPlan.ignoredNonHtmlFiles, ["blog/my archived post.html"]);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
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

  test("8. Production path guard validates exact public_html target, prevents protected collisions, and non-destructive rsync preserves protected dirs", async () => {
    const valid = validateProductionTargetPath(EXPECTED_PRODUCTION_PUBLIC_HTML);
    assert.equal(valid.productionTargetAbs, EXPECTED_PRODUCTION_PUBLIC_HTML);
    assert.equal(valid.pinnedHostFingerprint, EXPECTED_HOSTINGER_SSH_FINGERPRINT);
    assert.deepEqual([...valid.protectedDirs], ["preview", "wordpress-old", ".private", ".tmb"]);

    const rejectedTargets: Array<{ label: string; input: unknown }> = [
      { label: "Empty", input: "" },
      { label: "Relative path", input: "domains/talentwavedigital.com/public_html" },
      { label: "Trailing slash", input: `${EXPECTED_PRODUCTION_PUBLIC_HTML}/` },
      { label: "Double slash", input: `/home/u787851678//domains/talentwavedigital.com/public_html` },
      { label: "Staging path", input: "/home/u787851678/domains/talentwavedigital.com/nextjs-staging-preview" },
      { label: "CMS subdomain path", input: "/home/u787851678/domains/cms.talentwavedigital.com/public_html" },
      { label: "Domain root", input: "/home/u787851678/domains/talentwavedigital.com" },
      { label: "Home root", input: "/home/u787851678" },
      { label: "Subpath inside public_html", input: `${EXPECTED_PRODUCTION_PUBLIC_HTML}/preview` },
      { label: "Traversal", input: "/home/u787851678/domains/talentwavedigital.com/staging/../public_html" },
      { label: "Shell metachar", input: `${EXPECTED_PRODUCTION_PUBLIC_HTML};rm -rf /` },
    ];

    for (const c of rejectedTargets) {
      assert.throws(
        () => validateProductionTargetPath(c.input),
        ProductionTargetValidationError,
        `Expected production guard to reject ${c.label}`
      );
    }

    assert.doesNotThrow(() =>
      assertNoProtectedCollisionInArtifact(["index.html", "404.html", ".htaccess", "_next", "services", "blog"])
    );
    for (const badEntry of ["preview", "wordpress-old", ".private", ".tmb", "wp-config.php", ".env.production", "cms"]) {
      assert.throws(
        () => assertNoProtectedCollisionInArtifact(["index.html", badEntry]),
        ProductionTargetValidationError,
        `Expected artifact guard to reject collision with ${badEntry}`
      );
    }

    // Verify rsync with production exclusions and zero delete flag leaves protected dirs untouched
    const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "tw-prod-sync-"));
    try {
      const distOut = path.join(tmpRoot, "dist-out");
      const prodHtml = path.join(tmpRoot, "public_html");
      await fs.mkdir(distOut, { recursive: true });
      await fs.writeFile(path.join(distOut, "index.html"), "<html>new-static</html>", "utf8");
      await fs.writeFile(path.join(distOut, ".htaccess"), "DirectoryIndex index.html\n", "utf8");

      for (const dir of valid.protectedDirs) {
        await fs.mkdir(path.join(prodHtml, dir), { recursive: true });
        await fs.writeFile(path.join(prodHtml, dir, "marker.txt"), `preserve-${dir}`, "utf8");
      }

      execFileSync("rsync", [
        "-az",
        "--exclude=/preview/",
        "--exclude=/wordpress-old/",
        "--exclude=/.private/",
        "--exclude=/.tmb/",
        `${distOut}/`,
        `${prodHtml}/`,
      ]);

      assert.equal(
        await fs.readFile(path.join(prodHtml, "index.html"), "utf8"),
        "<html>new-static</html>"
      );
      for (const dir of valid.protectedDirs) {
        assert.equal(
          await fs.readFile(path.join(prodHtml, dir, "marker.txt"), "utf8"),
          `preserve-${dir}`
        );
      }

      // Also confirm deployment succeeds when optional preview/ is absent and never recreates it
      await fs.rm(path.join(prodHtml, "preview"), { recursive: true, force: true });
      execFileSync("rsync", [
        "-az",
        "--exclude=/preview/",
        "--exclude=/wordpress-old/",
        "--exclude=/.private/",
        "--exclude=/.tmb/",
        `${distOut}/`,
        `${prodHtml}/`,
      ]);
      await assert.rejects(() => fs.access(path.join(prodHtml, "preview")));
      assert.equal(
        await fs.readFile(path.join(prodHtml, "wordpress-old", "marker.txt"), "utf8"),
        "preserve-wordpress-old"
      );
    } finally {
      await fs.rm(tmpRoot, { recursive: true, force: true });
    }
  });
});
