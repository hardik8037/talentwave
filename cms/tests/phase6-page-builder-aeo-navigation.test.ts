import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { getPayload, type Payload } from "payload";
import configPromise from "../src/payload.config";
import { BlogPosts } from "../src/collections/BlogPosts";
import { Pages } from "../src/collections/Pages";
import { Services } from "../src/collections/Services";
import { PAGE_BLOCKS } from "../src/fields/pageBlocks";
import { WebsiteSettings } from "../src/globals/WebsiteSettings";
import { buildDefaultTeamMemberPermissions } from "../src/lib/auth/permissions";
import {
  mapPreviewBlogPost,
  mapPreviewPage,
  mapPreviewService,
  mapPreviewWebsiteSettings,
} from "../src/lib/preview/mappers";

const RUN_ID = `p6-${Date.now().toString(36)}`;

function collectFieldNames(fields: unknown[]): string[] {
  const names: string[] = [];
  for (const raw of fields) {
    if (!raw || typeof raw !== "object") continue;
    const field = raw as {
      name?: string;
      fields?: unknown[];
      tabs?: Array<{ fields?: unknown[] }>;
    };
    if (typeof field.name === "string") {
      names.push(field.name);
    }
    if (Array.isArray(field.fields)) {
      names.push(...collectFieldNames(field.fields));
    }
    if (Array.isArray(field.tabs)) {
      for (const tab of field.tabs) {
        if (Array.isArray(tab.fields)) {
          names.push(...collectFieldNames(tab.fields));
        }
      }
    }
  }
  return names;
}

describe("Phase 2 CMS Page Builder, AEO Metadata, Duplication & Navigation", () => {
  let payload: Payload;
  let ownerDoc: { id: string } | null = null;
  let createdOwner = false;
  const createdIds = {
    pages: [] as string[],
    users: [] as string[],
  };

  before(async () => {
    const resolvedConfig = await configPromise;
    payload = await getPayload({ config: resolvedConfig });

    const existingOwner = await payload.find({
      collection: "users",
      where: { role: { equals: "OWNER" } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });

    if (existingOwner.docs[0]) {
      ownerDoc = { id: String(existingOwner.docs[0].id) };
    } else {
      const created = await payload.create({
        collection: "users",
        data: {
          name: `Phase6 Owner ${RUN_ID}`,
          email: `owner-${RUN_ID}@talentwavedigital.invalid`,
          password: `OwnerPass!${RUN_ID}A9`,
          role: "OWNER",
          isActive: true,
          permissions: buildDefaultTeamMemberPermissions(),
        },
        overrideAccess: true,
        context: { skipAudit: true },
      });
      ownerDoc = { id: String(created.id) };
      createdOwner = true;
      createdIds.users.push(ownerDoc.id);
    }
  });

  after(async () => {
    for (const id of createdIds.pages) {
      await payload
        .delete({
          collection: "pages",
          id,
          overrideAccess: true,
          context: { skipAudit: true, skipPublishDispatch: true },
        })
        .catch(() => {});
    }
    if (createdOwner) {
      for (const id of createdIds.users) {
        await payload
          .delete({
            collection: "users",
            id,
            overrideAccess: true,
            context: { skipAudit: true },
          })
          .catch(() => {});
      }
    }
    await payload.destroy();
  });

  test("1. Registers all 20 PAGE_BLOCKS plus AEO and Navigation schema extensions", () => {
    assert.equal(PAGE_BLOCKS.length, 20);
    const expectedSlugs = [
      "imageTextSection",
      "imageGallery",
      "servicesShowcase",
      "statisticsSection",
      "testimonialsSection",
      "pricingSection",
      "logoShowcase",
      "videoSection",
    ];
    const blockSlugs = new Set(PAGE_BLOCKS.map((block) => block.slug));
    for (const slug of expectedSlugs) {
      assert.ok(blockSlugs.has(slug), `Missing PAGE_BLOCKS entry: ${slug}`);
    }

    const pageFieldNames = collectFieldNames(Pages.fields);
    assert.ok(pageFieldNames.includes("aeo"));
    assert.ok(pageFieldNames.includes("directAnswer"));
    assert.ok(pageFieldNames.includes("keyTakeaways"));
    assert.ok(pageFieldNames.includes("reviewedBy"));
    assert.ok(pageFieldNames.includes("lastVerifiedAt"));
    assert.ok(pageFieldNames.includes("references"));
    assert.ok(pageFieldNames.includes("contentType"));

    const serviceFieldNames = collectFieldNames(Services.fields);
    assert.ok(serviceFieldNames.includes("aeo"));
    assert.ok(serviceFieldNames.includes("directAnswer"));
    assert.ok(!serviceFieldNames.includes("contentType"));

    const blogFieldNames = collectFieldNames(BlogPosts.fields);
    assert.ok(blogFieldNames.includes("aeo"));
    assert.ok(blogFieldNames.includes("directAnswer"));
    assert.ok(blogFieldNames.includes("contentType"));

    const settingsFieldNames = collectFieldNames(WebsiteSettings.fields);
    assert.ok(settingsFieldNames.includes("headerNavItems"));
    assert.ok(settingsFieldNames.includes("headerCta"));
    assert.ok(settingsFieldNames.includes("footerColumns"));
    assert.ok(settingsFieldNames.includes("defaultTwitterHandle"));
    assert.ok(settingsFieldNames.includes("llmsSummary"));
  });

  test("2. Duplicating a published Page creates a safe draft copy with unique slug and preserved blocks", async () => {
    assert.ok(ownerDoc);

    const original = await payload.create({
      collection: "pages",
      data: {
        title: `Landing Template ${RUN_ID}`,
        slug: `p6-dup-source-${RUN_ID}`,
        pageTemplate: "standard",
        summary: "Source landing page for duplication check.",
        editorialStatus: "published",
        _status: "published",
        publishedAt: new Date("2026-12-01T10:00:00.000Z").toISOString(),
        publishedBy: ownerDoc.id,
        aeo: {
          contentType: "guide",
          directAnswer: "By resetting editorial state and appending a unique slug suffix.",
          keyTakeaways: [{ text: "Zero slug collisions on duplicate." }],
          reviewedBy: "Editorial Team",
        },
        sections: [
          {
            blockType: "statisticsSection",
            eyebrow: "Benchmarks",
            heading: "Measured Metrics",
            metrics: [{ value: "24/7", label: "Monitoring" }],
          },
        ],
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    createdIds.pages.push(String(original.id));

    const duplicate = await payload.duplicate({
      collection: "pages",
      id: String(original.id),
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    createdIds.pages.push(String(duplicate.id));

    assert.notEqual(String(duplicate.id), String(original.id));
    assert.equal(duplicate.title, `Landing Template ${RUN_ID} (Copy)`);
    assert.ok(duplicate.slug.startsWith(`p6-dup-source-${RUN_ID}-copy-`));
    assert.notEqual(duplicate.slug, original.slug);
    assert.equal(duplicate.editorialStatus, "draft");
    assert.equal(duplicate.publishedAt ?? null, null);
    assert.equal(duplicate.publishedBy ?? null, null);
    assert.equal(
      duplicate.aeo?.directAnswer,
      "By resetting editorial state and appending a unique slug suffix.",
    );
    assert.equal(duplicate.aeo?.contentType, "guide");
    assert.equal(duplicate.sections?.length, 1);
    assert.equal(duplicate.sections?.[0]?.blockType, "statisticsSection");
  });

  test("3. Preview mappers normalize new blocks, AEO metadata, and WebsiteSettings navigation safely", () => {
    const mappedSettings = mapPreviewWebsiteSettings(
      {
        websiteName: "Talentwave Digital",
        headerNavItems: [
          { label: "Services", href: "/services", navType: "services-megamenu", external: false },
          { label: "Bad Link", href: "javascript:alert(1)", navType: "link", external: false },
        ],
        headerCta: { label: "Start", href: "/contact" },
        footerColumns: [
          {
            heading: "Navigate",
            links: [
              { label: "About", href: "/about", external: false },
              { label: "Phish", href: "//evil.example", external: false },
            ],
          },
        ],
      },
      "https://cms.talentwavedigital.com",
    );

    assert.equal(mappedSettings.navigation.headerNavItems.length, 1);
    assert.equal(mappedSettings.navigation.headerNavItems[0]?.href, "/services");
    assert.equal(mappedSettings.navigation.headerCta.label, "Start");
    assert.equal(mappedSettings.navigation.headerCta.href, "/contact");
    assert.equal(mappedSettings.navigation.footerColumns.length, 1);
    assert.equal(mappedSettings.navigation.footerColumns[0]?.links.length, 1);
    assert.equal(mappedSettings.navigation.footerColumns[0]?.links[0]?.href, "/about");

    const mappedPage = mapPreviewPage({
      id: "pg-test",
      title: "Test Builder Page",
      slug: "test-builder",
      aeo: {
        contentType: "guide",
        directAnswer: "Twenty modular sections and AEO summaries.",
        keyTakeaways: [{ text: "Structured answers" }],
        reviewedBy: "Editorial Team",
        references: [
          { label: "Google Docs", url: "https://developers.google.com/search" },
          { label: "Bad Ref", url: "javascript:void(0)" },
        ],
      },
      sections: [
        {
          blockType: "pricingSection",
          heading: "Plans",
          tiers: [
            {
              name: "Growth",
              price: "$2,500",
              billingLabel: "/month",
              ctaHref: "/contact",
              features: [{ text: "Technical SEO" }],
            },
          ],
        },
        {
          blockType: "videoSection",
          heading: "Walkthrough",
          videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        },
      ],
    });

    assert.equal(mappedPage.aeo?.contentType, "guide");
    assert.equal(mappedPage.aeo?.directAnswer, "Twenty modular sections and AEO summaries.");
    assert.deepEqual(mappedPage.aeo?.keyTakeaways, ["Structured answers"]);
    assert.equal(mappedPage.aeo?.references.length, 1);
    assert.equal(mappedPage.sections.length, 2);
    const pricing = mappedPage.sections[0];
    assert.equal(pricing?.blockType, "pricingSection");
    if (pricing?.blockType === "pricingSection") {
      const tiers = pricing.tiers ?? [];
      assert.equal(tiers.length, 1);
      assert.equal(tiers[0]?.ctaHref, "/contact");
    }

    const mappedService = mapPreviewService({
      id: "svc-test",
      title: "SEO",
      slug: "seo",
      aeo: { directAnswer: "Technical and local SEO systems." },
    });
    assert.equal(mappedService.aeo?.directAnswer, "Technical and local SEO systems.");

    const mappedPost = mapPreviewBlogPost(
      {
        id: "post-test",
        title: "AEO Guide",
        slug: "aeo-guide",
        aeo: { contentType: "guide", directAnswer: "Structure headings as questions." },
      },
      "https://cms.talentwavedigital.com",
    );
    assert.equal(mappedPost.aeo?.contentType, "guide");
    assert.equal(mappedPost.aeo?.directAnswer, "Structure headings as questions.");
  });
});
