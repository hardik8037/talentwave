import assert from "node:assert/strict";
import { describe, test } from "node:test";
import robots from "../src/app/robots";
import { buildPortfolioLlmsTxtContent } from "../src/lib/seo/llms";
import { FALLBACK_PORTFOLIO_PROJECTS } from "../src/data/portfolio-meta";
import { buildPortfolioCatalogSummary } from "../src/lib/cms/client";
import {
  MODEL_TRAINING_CRAWLERS,
  SEARCH_AND_CITATION_CRAWLERS,
} from "../src/lib/seo/crawlers";
import {
  MAIN_ORGANIZATION_ID,
  PORTFOLIO_COLLECTION_ID,
  PORTFOLIO_WEBSITE_ID,
  buildPortfolioGraphJsonLd,
} from "../src/lib/seo/jsonld";

describe("Portfolio AEO/GEO Structured Data, Crawler Separation & llms.txt", () => {
  test("builds unified CollectionPage + CreativeWork JSON-LD graph linked to main Organization", () => {
    const catalog = buildPortfolioCatalogSummary(
      FALLBACK_PORTFOLIO_PROJECTS,
      "fallback"
    );
    const graphDoc = buildPortfolioGraphJsonLd(catalog);

    assert.equal(graphDoc["@context"], "https://schema.org");
    const nodes = graphDoc["@graph"] as Array<Record<string, unknown>>;
    assert.equal(nodes.length, 3);

    const org = nodes.find((n) => n["@type"] === "Organization");
    const website = nodes.find((n) => n["@type"] === "WebSite");
    const collection = nodes.find((n) => n["@type"] === "CollectionPage");

    assert.equal(org?.["@id"], MAIN_ORGANIZATION_ID);
    assert.equal(website?.["@id"], PORTFOLIO_WEBSITE_ID);
    assert.equal(collection?.["@id"], PORTFOLIO_COLLECTION_ID);

    const mainEntity = collection?.mainEntity as {
      "@type"?: string;
      numberOfItems?: number;
      itemListElement?: Array<{ item?: Record<string, unknown> }>;
    };
    assert.equal(mainEntity["@type"], "ItemList");
    assert.equal(mainEntity.numberOfItems, 16);
    assert.equal(
      mainEntity.itemListElement?.[0]?.item?.["@type"],
      "CreativeWork"
    );
    assert.equal(
      mainEntity.itemListElement?.[0]?.item?.name,
      "MRP Shop"
    );
    assert.equal(
      (mainEntity.itemListElement?.[0]?.item?.creator as { "@id"?: string })?.["@id"],
      MAIN_ORGANIZATION_ID
    );
  });

  test("robots.txt allows search/citation crawlers and disallows model-training crawlers", () => {
    const cfg = robots();
    const rules = Array.isArray(cfg.rules) ? cfg.rules : [cfg.rules];
    assert.equal(cfg.sitemap, "https://work.talentwavedigital.com/sitemap.xml");

    for (const agent of SEARCH_AND_CITATION_CRAWLERS) {
      const rule = rules.find((r) => r.userAgent === agent);
      assert.ok(rule, `Missing search rule for ${agent}`);
      assert.equal(rule.allow, "/");
    }

    for (const bot of MODEL_TRAINING_CRAWLERS) {
      const rule = rules.find((r) => r.userAgent === bot);
      assert.ok(rule, `Missing training disallow rule for ${bot}`);
      assert.equal(rule.disallow, "/");
      assert.equal(rule.allow, undefined);
    }
  });

  test("llms.txt accurately summarizes all 3 growth tracks and 16 engagements", async () => {
    const txt = await buildPortfolioLlmsTxtContent();
    assert.ok(txt.includes("https://work.talentwavedigital.com"));
    assert.ok(txt.includes("https://talentwavedigital.com"));
    assert.ok(txt.includes("Published Client Engagements (16)"));
    assert.ok(txt.includes("MRP Shop"));
    assert.ok(txt.includes("Hotel VD Rooms"));
    assert.ok(txt.includes("The Vault Jeweler"));
  });
});
