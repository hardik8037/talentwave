import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test, { describe } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleContent } from "../src/components/blog/article-content";
import { ArticleHeader } from "../src/components/blog/article-header";
import {
  getCmsConfig,
  mapCmsBlogPostToArticle,
  mapCmsServiceToServiceItem,
  mapCmsWebsiteSettingsToSiteConfig,
  type CmsBlogPost,
  type CmsService,
  type CmsWebsiteSettings,
} from "../src/lib/cms";
import { syncCmsMediaToPublic, resolveValidatedDownloadUrl } from "../src/lib/cms/media-mirror";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildServiceJsonLd,
  validateJsonLdObject,
} from "../src/lib/seo/jsonld";
import {
  buildBlogPostMetadata,
  buildServicePageMetadata,
  resolveCanonicalUrl,
} from "../src/lib/seo/metadata";

const SAMPLE_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function makeSite(): ReturnType<typeof mapCmsWebsiteSettingsToSiteConfig> {
  const raw: CmsWebsiteSettings = {
    websiteName: "Talentwave Digital",
    shortName: "Talentwave",
    tagline: "Different Thinking. Extraordinary Growth.",
    siteUrl: "https://talentwavedigital.com",
    siteDescription: "Connected growth agency.",
    contactEmail: "talentwaveagencyltd@gmail.com",
    phoneNumber: "+91 90997 20922",
    rawPhoneNumber: "9099720922",
    defaultSeoTitle: "Talentwave Digital — Default Title",
    defaultSeoDescription: "Default site description.",
  };
  return mapCmsWebsiteSettingsToSiteConfig(raw, "https://cms.talentwavedigital.com");
}

function makeRawPost(overrides: Partial<CmsBlogPost> = {}): CmsBlogPost {
  return {
    id: "post-1",
    title: "Technical Authority Playbook",
    slug: "seo-technical-authority-architecture",
    excerpt: "Discover how semantic entity graphs drive durable organic dominance.",
    category: { id: "cat-1", name: "SEO", slug: "seo", sortOrder: 1 },
    featuredImage: {
      id: "img-1",
      url: "https://cms.talentwavedigital.com/api/media/file/stage-0-sculpture.webp",
      altText: "Abstract digital architecture sculpture",
      isDecorative: false,
    },
    authorDisplayName: "Krishna Rana",
    authorRole: "Founder & Principal Strategist",
    authorBio: "Architecting high-performance growth systems.",
    authorImage: {
      id: "author-img-1",
      url: "https://cms.talentwavedigital.com/api/media/file/logo.png",
      altText: "Krishna Rana portrait",
    },
    authorProfileUrl: "https://talentwavedigital.com/about",
    readingTime: 6,
    editorialStatus: "published",
    _status: "published",
    publishedAt: "2026-11-15T00:00:00.000Z",
    updatedAt: "2026-11-28T10:30:00.000Z",
    tableOfContents: [{ anchorId: "semantic-shift", label: "The Semantic Shift" }],
    content: {
      root: {
        type: "root",
        children: [
          {
            type: "paragraph",
            children: [{ type: "text", text: "Executive intro text.", format: 0 }],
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
            type: "paragraph",
            children: [{ type: "text", text: "Section body text.", format: 0 }],
          },
        ],
      },
    },
    ...overrides,
  };
}

describe("Phase 4C — SEO Metadata, JSON-LD, FAQs, Author Profile & Media Mirroring", () => {
  test("1. Metadata builders enforce fallback chain, HTTPS canonical URL, and robots/draft controls", () => {
    const site = makeSite();

    // Case A: Explicit CMS SEO title & description used cleanly without truncation
    const explicitPost = mapCmsBlogPostToArticle(
      makeRawPost({
        seo: {
          seoTitle: "Modern Search Architecture & Semantic Authority | Talentwave Digital",
          metaDescription: "Custom meta description preserved cleanly from CMS.",
          canonicalUrl: "http://cms.talentwavedigital.com/blog/seo-technical-authority-architecture",
          robots: { noIndex: false, noFollow: false },
        },
      }),
      "https://cms.talentwavedigital.com"
    );

    const explicitMeta = buildBlogPostMetadata(
      explicitPost,
      site,
      "https://cms.talentwavedigital.com"
    );
    assert.equal(
      explicitMeta.title,
      "Modern Search Architecture & Semantic Authority | Talentwave Digital"
    );
    assert.equal(
      explicitMeta.description,
      "Custom meta description preserved cleanly from CMS."
    );
    assert.equal(
      explicitMeta.alternates?.canonical,
      "https://talentwavedigital.com/blog/seo-technical-authority-architecture"
    );
    assert.deepEqual(explicitMeta.robots, { index: true, follow: true });

    // Case B: Missing CMS SEO fields fall back to post title & excerpt
    const fallbackPost = mapCmsBlogPostToArticle(
      makeRawPost({ seo: null }),
      "https://cms.talentwavedigital.com"
    );
    const fallbackMeta = buildBlogPostMetadata(
      fallbackPost,
      site,
      "https://cms.talentwavedigital.com"
    );
    assert.equal(
      fallbackMeta.title,
      "Technical Authority Playbook — Talentwave Digital"
    );
    assert.equal(
      fallbackMeta.description,
      "Discover how semantic entity graphs drive durable organic dominance."
    );

    // Case C: Unpublished draft forces noindex/nofollow even if SEO omits robots
    const draftPost = mapCmsBlogPostToArticle(
      makeRawPost({ editorialStatus: "draft", _status: "draft" }),
      "https://cms.talentwavedigital.com"
    );
    const draftMeta = buildBlogPostMetadata(
      draftPost,
      site,
      "https://cms.talentwavedigital.com"
    );
    assert.deepEqual(draftMeta.robots, { index: false, follow: false });

    // Service SEO metadata preserves seoTitle & canonical URL
    const rawSvc: CmsService = {
      id: "svc-1",
      title: "Performance Marketing",
      slug: "performance-marketing",
      shortDescription: "Data-driven acquisition.",
      heroSupportingCopy: "Unified multi-channel performance.",
      editorialStatus: "published",
      _status: "published",
      seo: {
        seoTitle: "Performance Marketing Agency Services — Talentwave Digital",
        metaDescription: "Measurable customer acquisition and attribution.",
        robots: { noIndex: false, noFollow: true },
      },
    };
    const svcMeta = buildServicePageMetadata(
      mapCmsServiceToServiceItem(rawSvc),
      site,
      "https://cms.talentwavedigital.com"
    );
    assert.equal(
      svcMeta.title,
      "Performance Marketing Agency Services — Talentwave Digital"
    );
    assert.deepEqual(svcMeta.robots, { index: true, follow: false });
    assert.equal(
      resolveCanonicalUrl("/blog", "https://localhost:3001/blog"),
      "https://talentwavedigital.com/blog"
    );
  });

  test("2. JSON-LD builds valid BlogPosting, BreadcrumbList, Service, and strictly conditional FAQPage", () => {
    const site = makeSite();

    const noFaqPost = mapCmsBlogPostToArticle(
      makeRawPost({ faqs: [] }),
      "https://cms.talentwavedigital.com"
    );
    const blogLd = buildBlogPostingJsonLd({
      article: noFaqPost,
      siteConfig: site,
    });
    const blogCheck = validateJsonLdObject(blogLd);
    assert.equal(blogCheck.valid, true, blogCheck.errors.join("; "));
    assert.equal(blogLd["@type"], "BlogPosting");
    assert.equal(blogLd.datePublished, "2026-11-15T00:00:00.000Z");
    assert.equal(blogLd.dateModified, "2026-11-28T10:30:00.000Z");
    assert.equal(blogLd.articleSection, "SEO");
    assert.equal((blogLd.author as { "@type"?: string })["@type"], "Person");

    // FAQPage MUST NOT be generated when FAQs are empty
    assert.equal(buildFaqPageJsonLd(noFaqPost.faqs), null);

    // FAQPage validates cleanly when FAQs are populated
    const withFaqPost = mapCmsBlogPostToArticle(
      makeRawPost({
        faqs: [
          {
            question: "How does semantic SEO improve durability?",
            answer: "Entity depth resists superficial keyword volatility.",
          },
        ],
      }),
      "https://cms.talentwavedigital.com"
    );
    const faqLd = buildFaqPageJsonLd(withFaqPost.faqs);
    assert.ok(faqLd);
    const faqCheck = validateJsonLdObject(faqLd);
    assert.equal(faqCheck.valid, true, faqCheck.errors.join("; "));

    const bcLd = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
      { name: withFaqPost.title, path: `/blog/${withFaqPost.slug}` },
    ]);
    assert.equal(validateJsonLdObject(bcLd).valid, true);

    const svcLd = buildServiceJsonLd(
      mapCmsServiceToServiceItem({
        id: "svc-1",
        title: "Web Development",
        slug: "web-development",
        shortDescription: "Next.js engineering.",
        heroCapabilities: [{ capability: "App Router" }],
      }),
      site
    );
    assert.equal(validateJsonLdObject(svcLd).valid, true);
  });

  test("3. Author profile & FAQ repeater render cleanly on blog page only when present", () => {
    const postWithAuthorAndFaq = mapCmsBlogPostToArticle(
      makeRawPost({
        faqs: [
          {
            question: "What is entity-based indexing?",
            answer: "Retrieval grounded in verified domain relationships.",
          },
        ],
      }),
      "https://cms.talentwavedigital.com"
    );

    const headerHtml = renderToStaticMarkup(
      React.createElement(ArticleHeader, { article: postWithAuthorAndFaq })
    );
    assert.ok(headerHtml.includes("Krishna Rana"));
    assert.ok(headerHtml.includes("Founder &amp; Principal Strategist"));
    assert.ok(headerHtml.includes("Architecting high-performance growth systems."));
    assert.ok(headerHtml.includes('href="https://talentwavedigital.com/about"'));

    const contentHtml = renderToStaticMarkup(
      React.createElement(ArticleContent, {
        article: postWithAuthorAndFaq,
        cmsOrigin: "https://cms.talentwavedigital.com",
      })
    );
    assert.ok(contentHtml.includes('id="semantic-shift"'));
    assert.ok(contentHtml.includes("Frequently Asked Questions"));
    assert.ok(contentHtml.includes("What is entity-based indexing?"));

    // Without FAQs -> no FAQ section rendered
    const postNoFaq = mapCmsBlogPostToArticle(
      makeRawPost({ faqs: [], authorBio: null, authorProfileUrl: null, authorImage: null }),
      "https://cms.talentwavedigital.com"
    );
    const noFaqHtml = renderToStaticMarkup(
      React.createElement(ArticleContent, {
        article: postNoFaq,
        cmsOrigin: "https://cms.talentwavedigital.com",
      })
    );
    assert.equal(noFaqHtml.includes("Frequently Asked Questions"), false);
  });

  test("4. Build-time media mirror downloads verified assets deterministically and avoids duplicates", async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-media-mirror-"));
    const outDir = path.join(tmpDir, "public/cms-media");
    const manifestFile = path.join(tmpDir, "media-manifest.json");
    const pngBytes = Buffer.from(SAMPLE_PNG_BASE64, "base64");
    const expectedSha = crypto.createHash("sha256").update(pngBytes).digest("hex");

    let binaryDownloads = 0;
    const mockFetch = async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes("/api/media?")) {
        return new Response(
          JSON.stringify({
            docs: [
              {
                id: "m-1",
                filename: "logo.png",
                mimeType: "image/png",
                sha256: expectedSha,
                url: "http://localhost:3001/api/media/file/logo.png",
                altText: "Talentwave Logo",
                sourcePath: "/images/logo.png",
                width: 1,
                height: 1,
              },
              {
                id: "m-svg-skip",
                filename: "vector.svg",
                mimeType: "image/svg+xml",
                url: "http://localhost:3001/api/media/file/vector.svg",
                altText: "Unsafe SVG",
              },
            ],
            totalDocs: 2,
            limit: 200,
            totalPages: 1,
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }
      binaryDownloads += 1;
      return new Response(pngBytes, {
        status: 200,
        headers: { "content-type": "image/png" },
      });
    };

    try {
      const config = getCmsConfig({
        CMS_INTEGRATION_ENABLED: "true",
        CMS_API_URL: "http://localhost:3001/api",
      });

      const firstRun = await syncCmsMediaToPublic({
        config,
        fetchFn: mockFetch,
        outputDir: outDir,
        manifestPath: manifestFile,
      });
      assert.equal(firstRun.syncedCount, 1);
      assert.equal(firstRun.reusedCount, 0);
      assert.equal(firstRun.skippedCount, 1);
      assert.equal(binaryDownloads, 1);

      const secondRun = await syncCmsMediaToPublic({
        config,
        fetchFn: mockFetch,
        outputDir: outDir,
        manifestPath: manifestFile,
      });
      assert.equal(secondRun.syncedCount, 0);
      assert.equal(secondRun.reusedCount, 1);
      assert.equal(binaryDownloads, 1);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  test("5. Media mirror safely validates R2 CDN URLs, rejects untrusted external hosts, and preserves CMS media URLs", async () => {
    const cmsOrigin = "https://cms.talentwavedigital.com";

    // Valid Cloudflare R2 CDN URL
    assert.equal(
      resolveValidatedDownloadUrl(
        { id: "r2-1", url: "https://media.talentwavedigital.com/media/hero-poster.png" },
        cmsOrigin
      ),
      "https://media.talentwavedigital.com/media/hero-poster.png"
    );

    // Existing CMS relative & origin URLs preserved
    assert.equal(
      resolveValidatedDownloadUrl(
        { id: "cms-rel", url: "/api/media/file/stage-0-sculpture.webp" },
        cmsOrigin
      ),
      "https://cms.talentwavedigital.com/api/media/file/stage-0-sculpture.webp"
    );
    assert.equal(
      resolveValidatedDownloadUrl(
        { id: "cms-abs", url: "https://cms.talentwavedigital.com/api/media/file/logo.png" },
        cmsOrigin
      ),
      "https://cms.talentwavedigital.com/api/media/file/logo.png"
    );
    assert.equal(
      resolveValidatedDownloadUrl(
        { id: "cms-rebase", url: "http://localhost:3001/api/media/file/icon.png" },
        cmsOrigin
      ),
      "https://cms.talentwavedigital.com/api/media/file/icon.png"
    );

    // Invalid / untrusted external hosts rejected fail-closed
    for (const badUrl of [
      "https://evil.example.com/media/payload.png",
      "https://media.talentwavedigital.com.evil.com/media/logo.png",
      "http://media.talentwavedigital.com/media/insecure-http.png",
      "//evil.example.com/protocol-relative.png",
      "javascript:alert(1)",
    ]) {
      assert.equal(
        resolveValidatedDownloadUrl({ id: "bad", url: badUrl }, cmsOrigin),
        null,
        `Expected null for untrusted/unsafe URL: ${badUrl}`
      );
    }

    // Full syncCmsMediaToPublic integration with R2 CDN + CMS local URL + rejected untrusted host
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-r2-cdn-mirror-"));
    const outDir = path.join(tmpDir, "public/cms-media");
    const manifestFile = path.join(tmpDir, "media-manifest.json");
    const pngBytes = Buffer.from(SAMPLE_PNG_BASE64, "base64");
    const expectedSha = crypto.createHash("sha256").update(pngBytes).digest("hex");
    const fetchedUrls: string[] = [];

    const mockFetch = async (input: string | URL | Request) => {
      const url = String(input);
      fetchedUrls.push(url);
      if (url.includes("/api/media?")) {
        return new Response(
          JSON.stringify({
            docs: [
              {
                id: "m-r2",
                filename: "hero-r2.png",
                mimeType: "image/png",
                sha256: expectedSha,
                url: "https://media.talentwavedigital.com/media/hero-r2.png",
                altText: "R2 Asset",
              },
              {
                id: "m-cms",
                filename: "local-cms.png",
                mimeType: "image/png",
                sha256: expectedSha,
                url: "/api/media/file/local-cms.png",
                altText: "CMS Local Asset",
              },
              {
                id: "m-untrusted",
                filename: "evil.png",
                mimeType: "image/png",
                sha256: expectedSha,
                url: "https://untrusted-cdn.invalid/media/evil.png",
                altText: "Blocked External Host",
              },
            ],
            totalDocs: 3,
            limit: 200,
            totalPages: 1,
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }
      return new Response(pngBytes, {
        status: 200,
        headers: { "content-type": "image/png" },
      });
    };

    try {
      const config = getCmsConfig({
        CMS_INTEGRATION_ENABLED: "true",
        CMS_API_URL: "https://cms.talentwavedigital.com/api",
      });
      const result = await syncCmsMediaToPublic({
        config,
        fetchFn: mockFetch,
        outputDir: outDir,
        manifestPath: manifestFile,
      });

      assert.equal(result.syncedCount, 2);
      assert.equal(result.reusedCount, 0);
      assert.equal(result.skippedCount, 1);
      assert.ok(fetchedUrls.includes("https://media.talentwavedigital.com/media/hero-r2.png"));
      assert.equal(
        fetchedUrls.some((u) => u.includes("untrusted-cdn.invalid")),
        false
      );
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
