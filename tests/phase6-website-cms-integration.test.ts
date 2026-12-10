import assert from "node:assert/strict";
import test, { describe } from "node:test";
import {
  cmsPageSchema,
  cmsWebsiteSettingsSchema,
  isPublishableDynamicCmsPage,
  mapCmsPageToViewModel,
  mapCmsWebsiteSettingsToSiteConfig,
  RESERVED_STATIC_SLUGS,
} from "../src/lib/cms";
import { buildSitemapEntries } from "../src/app/sitemap";

function makeLexicalParagraph(text: string) {
  return {
    root: {
      type: "root" as const,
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

describe("Phase 3 — Main Website CMS Integration, Navigation, 20 Blocks & Dynamic Routing", () => {
  test("1. cmsPageSchema validates all 20 CMS PAGE_BLOCKS and AEO metadata", () => {
    const page = cmsPageSchema.parse({
      id: "page-20-blocks",
      title: "Full Capabilities Showcase",
      slug: "capabilities-showcase",
      pageTemplate: "standard",
      editorialStatus: "published",
      _status: "published",
      aeo: {
        contentType: "guide",
        directAnswer: "Twenty modular sections power dynamic static-exported pages.",
        keyTakeaways: [{ text: "All 20 blocks render in obsidian glass style." }],
        reviewedBy: "Talentwave Editorial",
        lastVerifiedAt: "2026-12-05T00:00:00.000Z",
        references: [{ label: "Google Search Docs", url: "https://developers.google.com/search" }],
      },
      sections: [
        { blockType: "heroSection", heading: "Hero", directAnswer: "Quick summary." },
        { blockType: "richContent", sectionTitle: "Rich", maxWidth: "wide", body: makeLexicalParagraph("Copy") },
        { blockType: "imageTextSection", alignment: "image-left", heading: "Split", copy: makeLexicalParagraph("Split copy") },
        { blockType: "imageGallery", columns: "3", heading: "Gallery", items: [] },
        { blockType: "servicesShowcase", layoutVariant: "cards-grid", heading: "Services", useAllPublishedServices: true },
        { blockType: "featureGrid", layoutVariant: "pillars-3", sectionTitle: "Intro", items: [] },
        { blockType: "processSteps", layoutVariant: "timeline", sectionTitle: "Steps", steps: [] },
        { blockType: "comparisonTable", heading: "Compare", rows: [] },
        { blockType: "principleRows", heading: "Principles", items: [] },
        { blockType: "statisticsSection", heading: "Stats", metrics: [{ value: "100%", label: "Static HTML" }] },
        { blockType: "testimonialsSection", heading: "Reviews", items: [{ quote: "Great work", authorName: "A. Client", verifiedPermission: true }] },
        { blockType: "caseShowcase", heading: "Cases", cases: [] },
        { blockType: "pricingSection", heading: "Scope", tiers: [{ name: "Core", priceLabel: "Custom", features: [{ label: "SEO" }] }] },
        { blockType: "faqSection", eyebrow: "FAQ", sectionTitle: "Questions", emitFaqSchema: true, faqs: [{ question: "Q?", answer: "A." }] },
        { blockType: "logoShowcase", heading: "Partners", logos: [] },
        { blockType: "videoSection", heading: "Overview", sourceType: "external", externalVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
        { blockType: "mediaShowcase", title: "Media", media: "media-1" },
        { blockType: "callToAction", heading: "CTA", buttonLabel: "Contact", buttonHref: "/contact" },
        { blockType: "newsletterSection", heading: "Updates", isSubscriptionEnabled: false },
        { blockType: "contactFormSection", heading: "Talk", formTitle: "Inquiry" },
      ],
    });

    assert.equal(page.sections?.length, 20);
    const mapped = mapCmsPageToViewModel(page);
    assert.equal(mapped.isPublished, true);
    assert.equal(mapped.sections.length, 20);
    assert.equal(mapped.aeo?.contentType, "guide");
    assert.deepEqual(mapped.aeo?.keyTakeaways, ["All 20 blocks render in obsidian glass style."]);
    assert.equal(mapped.aeo?.references.length, 1);
  });

  test("2. mapCmsWebsiteSettingsToSiteConfig maps header dropdowns, CTA, and footer columns while dropping unsafe URLs", () => {
    const parsed = cmsWebsiteSettingsSchema.parse({
      websiteName: "Talentwave Digital",
      defaultTwitterHandle: "@talentwave_in",
      llmsSummary: "Independent digital marketing and engineering agency.",
      headerNavItems: [
        { label: "Home", href: "/", navType: "link", external: false },
        { label: "Services", href: "/services", navType: "services-megamenu", external: false },
        {
          label: "Resources",
          href: "/blog",
          navType: "dropdown",
          external: false,
          dropdownItems: [
            { label: "Blog", href: "/blog", badge: "New" },
            { label: "Bad Link", href: "javascript:alert(1)" },
          ],
        },
        { label: "Unsafe", href: "//evil.example/steal", navType: "link", external: false },
      ],
      headerCta: { label: "Book Discovery", href: "/contact#inquiry-form" },
      footerColumns: [
        {
          heading: "Agency",
          links: [
            { label: "About", href: "/about", external: false },
            { label: "Work", href: "https://work.talentwavedigital.com", external: true },
            { label: "Bad Footer", href: "javascript:void(0)", external: false },
          ],
        },
      ],
    });

    const site = mapCmsWebsiteSettingsToSiteConfig(parsed, "https://cms.example.invalid");
    assert.equal(site.defaultTwitterHandle, "@talentwave_in");
    assert.equal(site.llmsSummary, "Independent digital marketing and engineering agency.");
    assert.equal(site.navigation.headerNavItems.length, 3);
    assert.equal(site.navigation.headerNavItems[2]?.navType, "dropdown");
    assert.equal(site.navigation.headerNavItems[2]?.dropdownItems.length, 1);
    assert.equal(site.navigation.headerCta.label, "Book Discovery");
    assert.equal(site.navigation.headerCta.href, "/contact#inquiry-form");
    assert.equal(site.navigation.footerColumns.length, 1);
    assert.equal(site.navigation.footerColumns[0]?.links.length, 2);
  });

  test("3. Dynamic page guard blocks reserved core routes and drafts, allowing only published dynamic slugs", () => {
    for (const reserved of RESERVED_STATIC_SLUGS) {
      const mapped = mapCmsPageToViewModel(
        cmsPageSchema.parse({
          id: `id-${reserved}`,
          title: reserved,
          slug: reserved,
          pageTemplate: "standard",
          editorialStatus: "published",
          _status: "published",
        })
      );
      assert.equal(
        isPublishableDynamicCmsPage(mapped),
        false,
        `Reserved slug '${reserved}' must never be routed via [slug]`
      );
    }

    const draftDynamic = mapCmsPageToViewModel(
      cmsPageSchema.parse({
        id: "dyn-draft",
        title: "Draft Landing",
        slug: "growth-audit-draft",
        pageTemplate: "standard",
        editorialStatus: "draft",
        _status: "draft",
      })
    );
    assert.equal(isPublishableDynamicCmsPage(draftDynamic), false);

    const publishedDynamic = mapCmsPageToViewModel(
      cmsPageSchema.parse({
        id: "dyn-live",
        title: "Growth Audit",
        slug: "growth-audit",
        pageTemplate: "standard",
        editorialStatus: "published",
        _status: "published",
      })
    );
    assert.equal(isPublishableDynamicCmsPage(publishedDynamic), true);
  });

  test("4. Sitemap includes fallback routes safely and preserves /hero-concepts exclusion", async () => {
    const entries = await buildSitemapEntries();
    const urls = entries.map((e) => e.url);
    assert.ok(urls.includes("https://talentwavedigital.com"));
    assert.ok(urls.includes("https://talentwavedigital.com/about"));
    assert.equal(urls.some((u) => u.includes("/hero-concepts")), false);
  });
});
