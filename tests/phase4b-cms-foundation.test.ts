import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test, { describe } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  LexicalRenderer,
  sanitizeLexicalHref,
  sanitizeSafeEmbedUrl,
} from "../src/components/blog/lexical-renderer";
import { siteConfig } from "../src/config/site";
import { BLOG_CATEGORIES } from "../src/data/blog";
import { SERVICE_CATEGORIES } from "../src/data/navigation";
import { ALL_SERVICE_SLUGS } from "../src/data/services";
import {
  CmsClientError,
  fetchPublishedBlogPosts,
  fetchPublishedServices,
  fetchWebsiteSettings,
  getBlogCatalogFromSource,
  getCmsConfig,
  getServicesCatalogFromSource,
  getSiteConfigFromSource,
  isCmsIntegrationEnabled,
  mapCmsBlogPostToArticle,
  mapCmsCategoriesToFilterTabs,
  mapCmsServiceToServiceItem,
  mapCmsWebsiteSettingsToSiteConfig,
  type CmsBlogCategory,
  type CmsBlogPost,
  type CmsLexicalState,
  type CmsService,
  type CmsWebsiteSettings,
} from "../src/lib/cms";

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function makeSampleService(overrides: Partial<CmsService> = {}): CmsService {
  return {
    id: "svc-uuid-1",
    title: "Performance Marketing",
    shortTitle: "Performance",
    slug: "performance-marketing",
    category: "Growth & Performance",
    categoryNumber: "01",
    serviceNumber: "01",
    shortDescription: "Data-driven acquisition engineered for ROI.",
    heroSupportingCopy: "Unified search, social, and CRO.",
    heroCapabilities: [{ capability: "Cross-Channel Attribution" }],
    icon: "BarChart3",
    visualIdentity: {
      accentColor: "#0CC0FD",
      ambientGlow: "rgba(12, 192, 253, 0.15)",
      diagramType: "funnel",
    },
    challengesSection: {
      eyebrow: "THE BUSINESS CHALLENGE",
      heading: "Why paid acquisition stalls.",
      description: "Disconnected attribution leaks budget.",
    },
    challenges: [
      {
        title: "Rising CAC",
        symptom: "Flatlining volume",
        description: "Auction inflation lowers efficiency.",
      },
    ],
    // Simulate legacy migration where section headers are empty/null
    capabilitiesSection: {
      eyebrow: null,
      heading: null,
      description: null,
    },
    features: [
      {
        title: "Full-Funnel Buying",
        description: "Coordinated Google and Meta acquisition.",
        tags: [{ tag: "Google Ads" }, { tag: "Meta Ads" }],
      },
    ],
    deliverablesSection: {},
    deliverables: [
      {
        title: "Acquisition Strategy",
        category: "Architecture",
        format: "Strategy Deck",
        description: "Channel mix and pacing blueprint.",
        items: [{ item: "ICP Breakdown" }],
      },
    ],
    approachSection: {
      eyebrow: "OUR APPROACH",
      heading: "Iterative revenue sprints.",
      description: "Structured optimization.",
    },
    processSteps: [
      {
        stepNumber: "01",
        title: "Audit",
        tagline: "DIAGNOSTIC",
        description: "Baseline unit economics review.",
        outcome: "Clean attribution model.",
      },
    ],
    whySection: {
      eyebrow: "WHY TALENTWAVE",
      heading: "Accountable growth.",
      description: "Aligned to net revenue.",
    },
    benefits: [
      {
        title: "Transparency",
        description: "100% client-owned ad accounts.",
        practicalValue: "Zero lock-in.",
      },
    ],
    faqsSection: {
      eyebrow: "FAQ",
      heading: "Common Questions",
    },
    faqs: [
      {
        question: "How quickly do campaigns launch?",
        answer: "Tracking and initial cohorts launch within two weeks.",
      },
    ],
    relatedServices: ["svc-uuid-2"],
    sortOrder: 1,
    editorialStatus: "published",
    _status: "published",
    seo: {
      seoTitle: "Performance Marketing Services — Talentwave Digital",
      metaDescription: "Scalable paid media and server-side attribution.",
      seoKeywords: [{ keyword: "performance marketing" }],
    },
    ...overrides,
  };
}

function makeSampleLexicalContent(): CmsLexicalState {
  return {
    root: {
      type: "root",
      direction: "ltr",
      format: "",
      indent: 0,
      version: 1,
      children: [
        {
          type: "paragraph",
          children: [
            { type: "text", text: "Executive intro paragraph with ", format: 0 },
            { type: "text", text: "bold insight", format: 1 },
            { type: "text", text: " and ", format: 0 },
            { type: "text", text: "inlineCode()", format: 16 },
          ],
        },
        {
          type: "block",
          fields: {
            blockType: "sectionAnchor",
            anchorId: "semantic-shift",
            label: "The Semantic Shift",
          },
        },
        {
          type: "heading",
          tag: "h2",
          children: [{ type: "text", text: "The Semantic Shift", format: 0 }],
        },
        {
          type: "heading",
          tag: "h3",
          children: [
            { type: "text", text: "Entity Subheading ", format: 0 },
            { type: "text", text: "Italic", format: 2 },
            { type: "text", text: " ", format: 0 },
            { type: "text", text: "Underlined", format: 8 },
          ],
        },
        {
          type: "paragraph",
          children: [
            {
              type: "link",
              fields: { url: "/services/seo-search-growth" },
              children: [{ type: "text", text: "Internal Link", format: 0 }],
            },
            { type: "text", text: " | ", format: 0 },
            {
              type: "link",
              fields: { url: "javascript:alert(1)" },
              children: [{ type: "text", text: "XSSBlockedLink", format: 0 }],
            },
          ],
        },
        {
          type: "list",
          tag: "ul",
          listType: "bullet",
          children: [
            {
              type: "listitem",
              children: [{ type: "text", text: "Bullet one", format: 0 }],
            },
          ],
        },
        {
          type: "list",
          tag: "ol",
          listType: "number",
          start: 1,
          children: [
            {
              type: "listitem",
              children: [{ type: "text", text: "Ordered step one", format: 0 }],
            },
          ],
        },
        {
          type: "quote",
          children: [{ type: "text", text: "Entities outlast strings.", format: 0 }],
        },
        {
          type: "block",
          fields: {
            blockType: "callout",
            tone: "highlight",
            heading: "Key Takeaway",
            body: "Semantic depth creates durable organic reach.",
          },
        },
        {
          type: "block",
          fields: {
            blockType: "keyTakeaways",
            heading: "Action Checklist",
            items: [{ point: "Verify canonical architecture" }],
          },
        },
        {
          type: "block",
          fields: {
            blockType: "safeEmbed",
            embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
            title: "Architecture Walkthrough",
            caption: "System overview",
          },
        },
        {
          type: "horizontalrule",
        },
        {
          type: "upload",
          relationTo: "media",
          value: {
            id: "media-inline-1",
            url: "/api/media/file/inline.png",
            altText: "Inline architecture figure",
            width: 800,
            height: 450,
          },
        },
      ],
    },
  };
}

describe("Phase 4B — Typed CMS Client, Mappers & Lexical Renderer", () => {
  test("1. Config defaults to dual-safe disabled mode and exposes zero secrets", () => {
    assert.equal(isCmsIntegrationEnabled({}), false);
    const defaultCfg = getCmsConfig({});
    assert.equal(defaultCfg.enabled, false);
    assert.equal(defaultCfg.allowStaticFallback, true);
    assert.equal(defaultCfg.apiBaseUrl, "http://localhost:3001/api");

    const prodCfg = getCmsConfig({
      CMS_INTEGRATION_ENABLED: "true",
      CMS_API_URL: "https://cms.talentwavedigital.com/",
      CMS_ALLOW_STATIC_FALLBACK: "false",
    });
    assert.equal(prodCfg.enabled, true);
    assert.equal(prodCfg.allowStaticFallback, false);
    assert.equal(prodCfg.apiBaseUrl, "https://cms.talentwavedigital.com/api");
    assert.equal(prodCfg.cmsOrigin, "https://cms.talentwavedigital.com");

    assert.throws(
      () => getCmsConfig({ CMS_API_URL: "ftp://invalid.example.com" }),
      (err) => err instanceof CmsClientError && err.code === "CONFIG_ERROR"
    );
  });

  test("2. Public client uses unauthenticated GETs, filters non-published docs, and validates with Zod", async () => {
    const requestedUrls: string[] = [];
    const seenHeaders: Array<Record<string, string>> = [];

    const mockFetch = async (input: string | URL | Request, init?: RequestInit) => {
      requestedUrls.push(String(input));
      const hdrs: Record<string, string> = {};
      new Headers(init?.headers).forEach((v, k) => {
        hdrs[k] = v;
      });
      seenHeaders.push(hdrs);

      return jsonResponse({
        docs: [
          makeSampleService({ slug: "published-svc", editorialStatus: "published", _status: "published" }),
          makeSampleService({ id: "svc-draft", slug: "draft-svc", editorialStatus: "draft", _status: "draft" }),
        ],
        totalDocs: 2,
        limit: 50,
        totalPages: 1,
      });
    };

    const config = getCmsConfig({
      CMS_INTEGRATION_ENABLED: "true",
      CMS_API_URL: "https://cms.talentwavedigital.com/api",
    });

    const services = await fetchPublishedServices({ config, fetchFn: mockFetch });
    assert.equal(services.length, 1);
    assert.equal(services[0]?.slug, "published-svc");
    assert.ok(requestedUrls[0]?.includes("where%5BeditorialStatus%5D%5Bequals%5D=published"));
    assert.ok(requestedUrls[0]?.includes("where%5B_status%5D%5Bequals%5D=published"));
    assert.equal(seenHeaders[0]?.authorization, undefined);
    assert.equal(seenHeaders[0]?.cookie, undefined);

    // Invalid response throws VALIDATION_ERROR
    await assert.rejects(
      () =>
        fetchWebsiteSettings({
          config,
          fetchFn: async () => jsonResponse({ wrongField: true }),
        }),
      (err) => err instanceof CmsClientError && err.code === "VALIDATION_ERROR"
    );

    // HTTP 500 throws HTTP_ERROR
    await assert.rejects(
      () =>
        fetchPublishedBlogPosts({
          config,
          fetchFn: async () => jsonResponse({ error: "fail" }, 500),
        }),
      (err) => err instanceof CmsClientError && err.code === "HTTP_ERROR" && err.status === 500
    );
  });

  test("3. Service, BlogPost, Category & WebsiteSettings mappers handle populated data and missing section intros", () => {
    const svc1 = makeSampleService({
      id: "uuid-1",
      slug: "performance-marketing",
      relatedServices: ["uuid-2"],
    });
    const svc2 = makeSampleService({
      id: "uuid-2",
      slug: "google-ads",
      title: "Google Ads",
      shortDescription: "High-intent Google Search and Shopping.",
      relatedServices: [],
    });
    const lookup = new Map<string, CmsService>([
      ["uuid-1", svc1],
      ["uuid-2", svc2],
    ]);

    const mappedService = mapCmsServiceToServiceItem(svc1, lookup);
    assert.equal(mappedService.title, "Performance Marketing");
    assert.equal(mappedService.positioningStatement, svc1.shortDescription);
    assert.ok(mappedService.solution.eyebrow.length > 0);
    assert.ok(mappedService.solution.heading.length > 0);
    assert.ok(mappedService.solution.description.length > 0);
    assert.ok(mappedService.deliverables.eyebrow.length > 0);
    assert.ok(mappedService.deliverables.heading.length > 0);
    assert.ok(mappedService.deliverables.description.length > 0);
    assert.equal(mappedService.relatedServices.length, 1);
    assert.equal(mappedService.relatedServices[0]?.slug, "google-ads");
    assert.equal(mappedService.seo.keywords[0], "performance marketing");

    const samplePost: CmsBlogPost = {
      id: "post-1",
      title: "Semantic Search Authority",
      slug: "seo-technical-authority-architecture",
      excerpt: "Technical authority wins modern search.",
      featuredImage: {
        id: "media-1",
        url: "/api/media/file/stage-0-sculpture.webp",
        altText: "Geometric architecture",
      },
      content: makeSampleLexicalContent(),
      tableOfContents: [{ anchorId: "semantic-shift", label: "The Semantic Shift" }],
      tags: [{ tag: "SEO" }],
      relatedPosts: [
        {
          id: "post-draft-rel",
          title: "Hidden Draft",
          slug: "hidden-draft",
          excerpt: "Should stay excluded.",
          editorialStatus: "draft",
          _status: "draft",
        },
        {
          id: "post-pub-rel",
          title: "Next.js Engineering",
          slug: "nextjs-creative-engineering-high-performance",
          excerpt: "Published article.",
          editorialStatus: "published",
          _status: "published",
        },
      ],
      category: { id: "cat-1", name: "SEO", slug: "seo", sortOrder: 1 },
      authorDisplayName: "Talentwave Editorial Team",
      authorRole: "Search & Systems Architecture",
      readingTime: 6,
      featured: true,
      editorialStatus: "published",
      _status: "published",
      publishedAt: "2026-11-15T00:00:00.000Z",
      updatedAt: "2026-11-20T00:00:00.000Z",
    };

    const mappedPost = mapCmsBlogPostToArticle(
      samplePost,
      "https://cms.talentwavedigital.com"
    );
    assert.equal(mappedPost.readingTime, "6 min read");
    assert.equal(mappedPost.publishedAtFormatted, "November 15, 2026");
    assert.equal(
      mappedPost.coverImage,
      "https://cms.talentwavedigital.com/api/media/file/stage-0-sculpture.webp"
    );
    assert.equal(mappedPost.isPublished, true);
    assert.equal(mappedPost.isDraft, false);
    assert.equal(mappedPost.tableOfContents[0]?.id, "semantic-shift");
    assert.deepEqual(mappedPost.relatedSlugs, [
      "nextjs-creative-engineering-high-performance",
    ]);

    const rawCategories: CmsBlogCategory[] = [
      { id: "c2", name: "SEO", slug: "seo", sortOrder: 1 },
      { id: "c1", name: "Digital Marketing", slug: "digital-marketing", sortOrder: 0 },
    ];
    const tabs = mapCmsCategoriesToFilterTabs(rawCategories);
    assert.deepEqual(tabs.filterLabels, ["All Articles", "Digital Marketing", "SEO"]);

    const settings: CmsWebsiteSettings = {
      websiteName: "Talentwave Digital",
      shortName: "Talentwave",
      tagline: "Different Thinking. Extraordinary Growth.",
      siteUrl: "https://talentwavedigital.com",
      siteDescription: "Connected growth agency.",
      logo: { id: "m-logo", url: "/api/media/file/logo.png", altText: "Brand Logo" },
      favicon: { id: "m-fav", url: "/api/media/file/icon.png", altText: "Site Icon" },
      contactEmail: "talentwaveagencyltd@gmail.com",
      phoneNumber: "+91 90997 20922",
      rawPhoneNumber: "9099720922",
      socialLinks: [
        {
          platform: "linkedin",
          url: "https://www.linkedin.com/company/talentwave-digital/",
          isVerified: true,
        },
      ],
      legalLinks: [{ label: "Privacy Policy", href: "/privacy-policy" }],
      footerText: null,
      defaultOgImage: null,
    };
    const mappedSite = mapCmsWebsiteSettingsToSiteConfig(
      settings,
      "https://cms.talentwavedigital.com"
    );
    assert.equal(mappedSite.contact.emailLink, "mailto:talentwaveagencyltd@gmail.com");
    assert.equal(mappedSite.contact.phoneLink, "tel:+919099720922");
    assert.equal(mappedSite.logoUrl, "https://cms.talentwavedigital.com/api/media/file/logo.png");
    assert.equal(mappedSite.social[0]?.label, "LinkedIn");
    assert.equal(mappedSite.footerText, null);
  });

  test("4. Dual-safe repository returns untouched static data when disabled and falls back safely", async () => {
    let fetchCalled = false;
    const guardFetch = async () => {
      fetchCalled = true;
      return jsonResponse({});
    };

    const disabledCfg = getCmsConfig({ CMS_INTEGRATION_ENABLED: "false" });
    const servicesRes = await getServicesCatalogFromSource({
      config: disabledCfg,
      fetchFn: guardFetch,
    });
    const blogRes = await getBlogCatalogFromSource({
      config: disabledCfg,
      fetchFn: guardFetch,
    });
    const siteRes = await getSiteConfigFromSource({
      config: disabledCfg,
      fetchFn: guardFetch,
    });

    assert.equal(fetchCalled, false);
    assert.equal(servicesRes.source, "static");
    assert.equal(servicesRes.services.length, ALL_SERVICE_SLUGS.length);
    assert.equal(servicesRes.serviceCategories.length, SERVICE_CATEGORIES.length);
    assert.equal(blogRes.source, "static");
    assert.equal(blogRes.filterLabels.length, BLOG_CATEGORIES.length);
    assert.equal(siteRes.source, "static");
    assert.equal(siteRes.config.name, siteConfig.name);

    // Enabled with failing CMS + fallback enabled falls back cleanly
    const fallbackCfg = getCmsConfig({
      CMS_INTEGRATION_ENABLED: "true",
      CMS_ALLOW_STATIC_FALLBACK: "true",
    });
    const fallbackRes = await getServicesCatalogFromSource({
      config: fallbackCfg,
      fetchFn: async () => {
        throw new Error("ECONNREFUSED");
      },
    });
    assert.equal(fallbackRes.source, "static");

    // Enabled with failing CMS + fallback disabled throws typed error
    const strictCfg = getCmsConfig({
      CMS_INTEGRATION_ENABLED: "true",
      CMS_ALLOW_STATIC_FALLBACK: "false",
    });
    await assert.rejects(
      () =>
        getServicesCatalogFromSource({
          config: strictCfg,
          fetchFn: async () => {
            throw new Error("ECONNREFUSED");
          },
        }),
      (err) => err instanceof CmsClientError && err.code === "NETWORK_ERROR"
    );
  });

  test("5. Pure React LexicalRenderer renders all supported nodes and sanitizes dangerous URLs", async () => {
    assert.equal(sanitizeLexicalHref("javascript:alert(1)"), null);
    assert.equal(sanitizeLexicalHref("data:text/html,<script>"), null);
    assert.equal(sanitizeLexicalHref("/services/seo-search-growth"), "/services/seo-search-growth");
    assert.equal(sanitizeSafeEmbedUrl("https://evil.example.com/embed"), null);
    assert.ok(sanitizeSafeEmbedUrl("https://www.youtube.com/embed/dQw4w9WgXcQ"));

    const html = renderToStaticMarkup(
      React.createElement(LexicalRenderer, {
        content: makeSampleLexicalContent(),
        cmsOrigin: "https://cms.talentwavedigital.com",
        showExecutiveSummaryCard: true,
      })
    );

    assert.ok(html.includes("EXECUTIVE SUMMARY"));
    assert.ok(html.includes("<strong"));
    assert.ok(html.includes("<code"));
    assert.ok(html.includes('id="semantic-shift"'));
    assert.ok(html.includes("<h2"));
    assert.ok(html.includes("<h3"));
    assert.ok(html.includes("<blockquote"));
    assert.ok(html.includes("Key Takeaway"));
    assert.ok(html.includes("Action Checklist"));
    assert.ok(html.includes("https://www.youtube.com/embed/dQw4w9WgXcQ"));
    assert.ok(html.includes("https://cms.talentwavedigital.com/api/media/file/inline.png"));
    assert.ok(html.includes("<hr"));
    assert.equal(html.includes("javascript:"), false);
    assert.ok(html.includes("XSSBlockedLink"));

    // Confirm zero Lexical editor package imports in root src/
    const rendererSource = await fs.readFile(
      path.resolve(process.cwd(), "src/components/blog/lexical-renderer.tsx"),
      "utf8"
    );
    assert.equal(rendererSource.includes("@payloadcms/richtext-lexical"), false);
  });
});
