import assert from "node:assert/strict";
import test, { describe } from "node:test";
import robots from "../src/app/robots";
import { buildLlmsTxtContent } from "../src/lib/seo/llms";
import { metadata as heroConceptsMetadata } from "../src/app/hero-concepts/layout";
import { mapCmsWebsiteSettingsToSiteConfig, mapCmsServiceToServiceItem } from "../src/lib/cms";
import {
  LOCAL_BUSINESS_ID,
  ORGANIZATION_ID,
  WEBSITE_ID,
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildProfessionalServiceJsonLd,
  buildServiceJsonLd,
  buildWebPageJsonLd,
  buildWebSiteJsonLd,
  validateJsonLdObject,
} from "../src/lib/seo/jsonld";
import { buildPageMetadata } from "../src/lib/seo/metadata";
import {
  MODEL_TRAINING_CRAWLERS,
  SEARCH_AND_CITATION_CRAWLERS,
} from "../src/lib/seo/crawlers";

describe("Phase 4 — Unified AEO/GEO Entity Graph, Crawler Policies, llms.txt & Hardening", () => {
  test("1. Unified JSON-LD entity graph links Organization, ProfessionalService, WebSite, WebPage, Service & Breadcrumb via @id", () => {
    const site = mapCmsWebsiteSettingsToSiteConfig(
      {
        websiteName: "Talentwave Digital",
        siteUrl: "https://talentwavedigital.com",
        contactEmail: "talentwaveagencyltd@gmail.com",
        phoneNumber: "+91 90997 20922",
        address: "112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna, Surat",
        defaultTwitterHandle: "@talentwave_in",
      },
      "https://cms.talentwavedigital.com"
    );

    const org = buildOrganizationJsonLd(site);
    const localBiz = buildProfessionalServiceJsonLd(site);
    const webSite = buildWebSiteJsonLd(site);
    const aboutPage = buildWebPageJsonLd({
      pageType: "AboutPage",
      pathname: "/about",
      name: "About Talentwave Digital",
      description: "Connected digital growth agency.",
      hasBreadcrumb: true,
    });
    const service = buildServiceJsonLd(
      mapCmsServiceToServiceItem({
        id: "svc-seo",
        title: "SEO & Search Growth",
        slug: "seo-search-growth",
        shortDescription: "Technical SEO and search architecture.",
        heroCapabilities: [{ capability: "Technical SEO" }],
      }),
      site
    );
    const breadcrumb = buildBreadcrumbJsonLd(
      [
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
      ],
      "/services"
    );

    assert.equal(org["@id"], ORGANIZATION_ID);
    assert.equal(localBiz["@id"], LOCAL_BUSINESS_ID);
    assert.equal((localBiz.parentOrganization as { "@id"?: string })["@id"], ORGANIZATION_ID);
    assert.equal(webSite["@id"], WEBSITE_ID);
    assert.equal((webSite.publisher as { "@id"?: string })["@id"], ORGANIZATION_ID);
    assert.equal(aboutPage["@type"], "AboutPage");
    assert.equal(aboutPage["@id"], "https://talentwavedigital.com/about#webpage");
    assert.equal((aboutPage.isPartOf as { "@id"?: string })["@id"], WEBSITE_ID);
    assert.equal((aboutPage.about as { "@id"?: string })["@id"], ORGANIZATION_ID);
    assert.equal((service.provider as { "@id"?: string })["@id"], ORGANIZATION_ID);
    assert.equal(breadcrumb?.["@id"], "https://talentwavedigital.com/services#breadcrumb");

    for (const node of [org, localBiz, webSite, aboutPage, service, breadcrumb]) {
      const check = validateJsonLdObject(node);
      assert.equal(check.valid, true, check.errors.join("; "));
    }
  });

  test("2. robots.txt separates allowed search/citation crawlers from disallowed model-training crawlers", () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];

    assert.equal(config.sitemap, "https://talentwavedigital.com/sitemap.xml");

    for (const agent of SEARCH_AND_CITATION_CRAWLERS) {
      const rule = rules.find((r) => r.userAgent === agent);
      assert.ok(rule, `Expected explicit search/citation rule for ${agent}`);
      assert.equal(rule.allow, "/");
    }

    for (const trainingAgent of MODEL_TRAINING_CRAWLERS) {
      const rule = rules.find((r) => r.userAgent === trainingAgent);
      assert.ok(rule, `Expected explicit disallow rule for training bot ${trainingAgent}`);
      assert.equal(rule.disallow, "/");
      assert.equal(rule.allow, undefined);
    }
  });

  test("3. Hero concepts lab enforces noindex/nofollow and buildPageMetadata propagates verified Twitter handle only when present", () => {
    assert.deepEqual(heroConceptsMetadata.robots, {
      index: false,
      follow: false,
    });

    const withHandle = mapCmsWebsiteSettingsToSiteConfig(
      { websiteName: "Talentwave Digital", defaultTwitterHandle: "@talentwave_in" },
      "https://cms.example.invalid"
    );
    const metaWithHandle = buildPageMetadata(null, withHandle, {
      pathname: "/about",
      cmsOrigin: "https://cms.example.invalid",
      fallbackTitle: "About",
      fallbackDescription: "Description",
    });
    assert.equal(metaWithHandle.twitter?.site, "@talentwave_in");

    const withoutHandle = mapCmsWebsiteSettingsToSiteConfig(
      { websiteName: "Talentwave Digital" },
      "https://cms.example.invalid"
    );
    const metaWithoutHandle = buildPageMetadata(null, withoutHandle, {
      pathname: "/about",
      cmsOrigin: "https://cms.example.invalid",
      fallbackTitle: "About",
      fallbackDescription: "Description",
    });
    assert.equal(metaWithoutHandle.twitter?.site, undefined);
  });

  test("4. llms.txt generator exposes accurate location, markets, services, and portfolio subdomain link", async () => {
    const content = await buildLlmsTxtContent();
    assert.ok(content.includes("# Talentwave Digital"));
    assert.ok(content.includes("Surat, Gujarat, India"));
    assert.ok(content.includes("https://talentwavedigital.com/services/seo-search-growth"));
    assert.ok(content.includes("https://work.talentwavedigital.com"));
  });
});
