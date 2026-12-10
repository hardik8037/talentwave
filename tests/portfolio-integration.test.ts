import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import {
  assertNoPortfolioArtifactCollision,
  EXPECTED_HOSTINGER_SSH_FINGERPRINT,
  EXPECTED_MAIN_SITE_PUBLIC_HTML,
  PortfolioTargetValidationError,
  validatePortfolioTargetPath,
} from "../scripts/deploy-portfolio-guard";
import {
  FOOTER_NAVIGATION,
  MAIN_NAV_ITEMS,
  PORTFOLIO_SITE_URL,
} from "../src/data/navigation";
import { buildSitemapEntries } from "../src/app/sitemap";

describe("Main Website Work Navigation & Standalone Portfolio Deployment Isolation", () => {
  test("main site header, mobile nav data, and footer include external Work link to work.talentwavedigital.com", () => {
    assert.equal(PORTFOLIO_SITE_URL, "https://work.talentwavedigital.com");

    const headerWork = MAIN_NAV_ITEMS.find((item) => item.label === "Work");
    assert.ok(headerWork, "Expected Work link in MAIN_NAV_ITEMS");
    assert.equal(headerWork.href, "https://work.talentwavedigital.com");
    assert.equal(headerWork.external, true);

    const footerWork = FOOTER_NAVIGATION.company.find(
      (item) => item.label === "Work"
    );
    assert.ok(footerWork, "Expected Work link in FOOTER_NAVIGATION.company");
    assert.equal(footerWork.href, "https://work.talentwavedigital.com");
    assert.equal(footerWork.external, true);

    const headerSource = fs.readFileSync(
      path.resolve("src/components/navigation/header.tsx"),
      "utf8"
    );
    const mobileNavSource = fs.readFileSync(
      path.resolve("src/components/navigation/mobile-nav.tsx"),
      "utf8"
    );
    const footerSource = fs.readFileSync(
      path.resolve("src/components/footer/footer.tsx"),
      "utf8"
    );

    assert.match(headerSource, /if\s*\(item\.external\)/);
    assert.match(mobileNavSource, /if\s*\(item\.external\)/);
    assert.match(footerSource, /"external"\s*in\s*item/);
  });

  test("main site has no /work page route and excludes portfolio URLs from sitemap", async () => {
    assert.equal(
      fs.existsSync(path.resolve("src/app/work")),
      false,
      "Main website must NOT create src/app/work route"
    );

    const originalEnabled = process.env.CMS_INTEGRATION_ENABLED;
    process.env.CMS_INTEGRATION_ENABLED = "false";
    try {
      const entries = await buildSitemapEntries();
      for (const entry of entries) {
        assert.equal(entry.url.includes("/work"), false);
        assert.equal(
          entry.url.includes("work.talentwavedigital.com"),
          false
        );
      }
    } finally {
      process.env.CMS_INTEGRATION_ENABLED = originalEnabled;
    }
  });

  test("portfolio deployment guard accepts isolated subdomain targets and fails closed on unsafe/main paths", () => {
    const valid = validatePortfolioTargetPath(
      "/home/u787851678/domains/work.talentwavedigital.com/public_html"
    );
    assert.equal(
      valid.portfolioTargetAbs,
      "/home/u787851678/domains/work.talentwavedigital.com/public_html"
    );
    assert.equal(
      valid.portfolioTargetRel,
      "domains/work.talentwavedigital.com/public_html"
    );
    assert.equal(
      valid.pinnedHostFingerprint,
      EXPECTED_HOSTINGER_SSH_FINGERPRINT
    );

    const rejectedTargets = [
      undefined,
      "",
      "domains/work.talentwavedigital.com/public_html",
      "/",
      "/home/u787851678",
      "/home/u787851678/domains/talentwavedigital.com",
      EXPECTED_MAIN_SITE_PUBLIC_HTML,
      `${EXPECTED_MAIN_SITE_PUBLIC_HTML}/work`,
      "/home/u787851678/domains/talentwavedigital.com/nextjs-staging-preview",
      "/home/u787851678/domains/cms.talentwavedigital.com/app",
      "/home/u787851678/domains/work.talentwavedigital.com/public_html/",
      "/home/u787851678/domains/../etc/passwd",
      "/home/u787851678/domains/work.talentwavedigital.com/wordpress",
      "/home/u787851678/domains/work.talentwavedigital.com/preview",
    ];

    for (const target of rejectedTargets) {
      assert.throws(
        () => validatePortfolioTargetPath(target),
        PortfolioTargetValidationError
      );
    }

    assert.doesNotThrow(() =>
      assertNoPortfolioArtifactCollision([
        "index.html",
        "404.html",
        "sitemap.xml",
        "robots.txt",
        ".htaccess",
        "_next",
        "cms-media",
      ])
    );
    assert.throws(
      () => assertNoPortfolioArtifactCollision(["index.html", "wp-config.php"]),
      PortfolioTargetValidationError
    );
  });

  test("portfolio GitHub workflow is isolated from cms_publish, enforces PR validation-only, two-stage concurrency, and pins SSH fingerprint", () => {
    const workflow = fs.readFileSync(
      path.resolve(".github/workflows/publish-portfolio.yml"),
      "utf8"
    );

    assert.match(workflow, /types:\s*\[portfolio_publish\]/);
    assert.equal(workflow.includes("cms_publish"), false);
    assert.match(workflow, /pull_request:/);
    assert.match(workflow, /default:\s*"build-only"/);
    assert.match(workflow, /group:\s*portfolio-build-\$\{\{\s*github\.ref\s*\}\}/);
    assert.match(workflow, /cancel-in-progress:\s*true/);
    assert.match(workflow, /group:\s*hostinger-portfolio-subdomain/);
    assert.match(workflow, /cancel-in-progress:\s*false/);
    assert.match(workflow, /vars\.ENABLE_PORTFOLIO_DEPLOY == 'true'/);
    assert.match(workflow, /vars\.ENABLE_AUTO_PUBLISH == 'true'/);
    assert.match(workflow, /github\.ref == 'refs\/heads\/main'/);
    assert.match(workflow, /scripts\/deploy-portfolio-guard\.ts/);
    assert.match(workflow, /rsync -az/);
    assert.equal(workflow.includes("--delete"), false);
    const deployPortfolioBlock = workflow.slice(workflow.indexOf("deploy-portfolio:"));
    assert.equal(deployPortfolioBlock.includes("pull_request"), false);
    assert.match(deployPortfolioBlock, /github\.event_name == 'push'/);
  });
});
