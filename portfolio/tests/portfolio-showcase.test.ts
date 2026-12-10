import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { FALLBACK_PORTFOLIO_PROJECTS } from "../src/data/portfolio-meta";
import {
  buildPortfolioCatalogSummary,
  extractLexicalParagraphs,
  getPortfolioCatalogFromSource,
  mapCmsDocToPortfolioProject,
} from "../src/lib/cms/client";
import { getPortfolioCmsConfig } from "../src/lib/cms/config";
import {
  buildWhatsAppBriefMessage,
  buildWhatsAppUrl,
  filterPortfolioProjects,
  getBrandInitials,
  sanitizePublicUrl,
} from "../src/lib/utils";

describe("Standalone Portfolio Data, Filtering, CMS Mapping & WhatsApp Brief Builder", () => {
  test("computes accurate summary counts across all 16 brands, 2 markets, 9 services, and 39 engagements in requested order", () => {
    const summary = buildPortfolioCatalogSummary(
      FALLBACK_PORTFOLIO_PROJECTS,
      "fallback"
    );

    assert.equal(summary.projects.length, 16);
    assert.deepEqual(
      summary.projects.slice(0, 6).map((p) => p.clientName),
      [
        "MRP Shop",
        "Ganga Fashions",
        "ATV Bike India",
        "Norbu.ai",
        "Craftkriti",
        "Hotel VD Rooms",
      ]
    );
    assert.equal(summary.projects[5].displayOrder, 1);
    assert.equal(summary.trackCounts.india, 7);
    assert.equal(summary.trackCounts.australia, 4);
    assert.equal(summary.trackCounts.jewellery, 5);
    assert.equal(summary.distinctCountriesCount, 2);
    assert.equal(Object.keys(summary.serviceCounts).length, 9);
    assert.equal(summary.serviceCounts["SEO"], 8);
    assert.equal(summary.serviceCounts["Web Development"], 5);
    assert.equal(summary.serviceCounts["Social Media"], 5);
    assert.equal(summary.serviceCounts["Social Media Management"], 2);
    assert.equal(summary.serviceCounts["Google Ads"], 6);
    assert.equal(summary.serviceCounts["Meta Ads"], 2);
    assert.equal(summary.serviceCounts["Shopify Development"], 1);
    assert.equal(summary.serviceCounts["AI Jewellery Shoot"], 5);
    assert.equal(summary.serviceCounts["AI Reels"], 5);
    assert.equal(summary.totalEngagements, 39);
  });

  test("filters accurately across growth tracks, services, and free-text search", () => {
    assert.equal(
      filterPortfolioProjects(FALLBACK_PORTFOLIO_PROJECTS, {
        activeTrack: "india",
        activeService: "all",
        searchQuery: "",
      }).length,
      7
    );

    assert.equal(
      filterPortfolioProjects(FALLBACK_PORTFOLIO_PROJECTS, {
        activeTrack: "all",
        activeService: "Meta Ads",
        searchQuery: "",
      }).length,
      2
    );

    assert.equal(
      filterPortfolioProjects(FALLBACK_PORTFOLIO_PROJECTS, {
        activeTrack: "all",
        activeService: "Shopify Development",
        searchQuery: "",
      })[0]?.clientName,
      "Craftkriti"
    );

    assert.equal(
      filterPortfolioProjects(FALLBACK_PORTFOLIO_PROJECTS, {
        activeTrack: "australia",
        activeService: "Google Ads",
        searchQuery: "",
      }).length,
      4
    );

    assert.equal(
      filterPortfolioProjects(FALLBACK_PORTFOLIO_PROJECTS, {
        activeTrack: "all",
        activeService: "all",
        searchQuery: "thrivecaresupportservices.com.au",
      })[0]?.clientName,
      "Thrive Care"
    );

    assert.equal(
      filterPortfolioProjects(FALLBACK_PORTFOLIO_PROJECTS, {
        activeTrack: "jewellery",
        activeService: "AI Reels",
        searchQuery: "Vault",
      }).length,
      1
    );

    assert.equal(
      filterPortfolioProjects(FALLBACK_PORTFOLIO_PROJECTS, {
        activeTrack: "all",
        activeService: "all",
        searchQuery: "nonexistent-brand-xyz",
      }).length,
      0
    );
  });

  test("generates URL-encoded WhatsApp brief links and validates public URLs safely", () => {
    const msg = buildWhatsAppBriefMessage({
      brandName: "Royal Diamonds",
      website: "royaldiamonds.in",
      services: ["AI Jewellery Shoot", "AI Reels"],
    });
    assert.match(msg, /Royal Diamonds \(royaldiamonds\.in\)/);
    assert.match(msg, /AI Jewellery Shoot, AI Reels/);

    const waUrl = buildWhatsAppUrl(msg);
    assert.ok(waUrl.startsWith("https://wa.me/919099720922?text="));
    const parsed = new URL(waUrl);
    assert.equal(parsed.searchParams.get("text"), msg);

    assert.equal(sanitizePublicUrl("javascript:alert(1)"), null);
    assert.equal(sanitizePublicUrl("data:text/html,<script>"), null);
    assert.equal(
      sanitizePublicUrl("https://itcures.com.au"),
      "https://itcures.com.au/"
    );
  });

  test("maps CMS docs strictly, handles missing optional fields, and excludes non-published docs", async () => {
    const config = getPortfolioCmsConfig({
      CMS_INTEGRATION_ENABLED: "true",
      CMS_ALLOW_STATIC_FALLBACK: "false",
      CMS_API_URL: "https://cms.talentwavedigital.com",
    });

    const mockFetch = async () =>
      new Response(
        JSON.stringify({
          docs: [
            {
              id: "1",
              title: "Minimal Published Brand",
              slug: "minimal-brand",
              clientName: "Minimal Published Brand",
              clientDomain: null,
              clientWebsiteUrl: null,
              growthTrack: "jewellery",
              countryMarket: "Jewellery Brand",
              servicesDelivered: ["AI Reels"],
              shortDescription: "Published brand with no optional media or URL.",
              editorialStatus: "published",
              _status: "published",
              displayOrder: 1,
            },
            {
              id: "2",
              title: "Hidden Draft Brand",
              slug: "hidden-draft",
              clientName: "Hidden Draft Brand",
              growthTrack: "india",
              countryMarket: "India",
              servicesDelivered: ["SEO"],
              shortDescription: "Should be stripped client-side too.",
              editorialStatus: "draft",
              _status: "draft",
              displayOrder: 2,
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );

    const catalog = await getPortfolioCatalogFromSource({
      config,
      fetchFn: mockFetch,
    });

    assert.equal(catalog.source, "cms");
    assert.equal(catalog.projects.length, 1);
    assert.equal(catalog.projects[0].clientName, "Minimal Published Brand");
    assert.equal(catalog.projects[0].projectLogo, null);
    assert.equal(catalog.projects[0].clientWebsiteUrl, null);
    assert.equal(getBrandInitials(catalog.projects[0].clientName), "MP");

    const lexicalText = extractLexicalParagraphs({
      root: {
        children: [
          { children: [{ text: "Paragraph one" }] },
          { children: [{ text: "Paragraph two" }] },
        ],
      },
    });
    assert.deepEqual(lexicalText, ["Paragraph one", "Paragraph two"]);

    const mapped = mapCmsDocToPortfolioProject(
      {
        id: "3",
        title: "Unsafe Link Brand",
        slug: "unsafe-link",
        clientName: "Unsafe Link Brand",
        clientWebsiteUrl: "javascript:alert(1)",
        ctaUrl: "javascript:void(0)",
        growthTrack: "india",
        countryMarket: "India",
        servicesDelivered: ["SEO"],
        shortDescription: "Verifies URL sanitization.",
      },
      config,
      null
    );
    assert.equal(mapped.clientWebsiteUrl, null);
    assert.equal(mapped.ctaUrl, null);
  });

  test("fails closed in strict CMS mode when CMS returns HTTP 500", async () => {
    const config = getPortfolioCmsConfig({
      CMS_INTEGRATION_ENABLED: "true",
      CMS_ALLOW_STATIC_FALLBACK: "false",
      CMS_API_URL: "https://cms.talentwavedigital.com",
    });

    await assert.rejects(() =>
      getPortfolioCatalogFromSource({
        config,
        fetchFn: async () => new Response("error", { status: 500 }),
      })
    );
  });
});
