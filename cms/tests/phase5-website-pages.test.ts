import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { REST_GET } from "@payloadcms/next/routes";
import { getPayload, type Payload } from "payload";
import configPromise from "../src/payload.config";
import { Pages } from "../src/collections/Pages";
import { WebsiteSettings } from "../src/globals/WebsiteSettings";
import { PAGE_BLOCKS } from "../src/fields/pageBlocks";
import {
  buildCorePagesSeedData,
  CORE_PAGE_SLUGS,
  runCorePagesMigration,
  type CorePageSeed,
  type CorePageSlug,
} from "../src/lib/migration/corePagesMigrator";
import { buildDefaultTeamMemberPermissions } from "../src/lib/auth/permissions";
import {
  dispatchGitHubPublishEvent,
  shouldDispatchGlobalPublishEvent,
  shouldDispatchPublishEvent,
} from "../src/lib/publishing/dispatch";

const RUN_ID = `p5-${Date.now().toString(36)}`;

function minimalLexicalDoc(text: string) {
  return {
    root: {
      type: "root",
      children: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              detail: 0,
              format: 0,
              mode: "normal",
              style: "",
              text,
              version: 1,
            },
          ],
          direction: "ltr" as const,
          format: "" as const,
          indent: 0,
          textFormat: 0,
          version: 1,
        },
      ],
      direction: "ltr" as const,
      format: "" as const,
      indent: 0,
      version: 1,
    },
  };
}

describe("Phase 5 Website Pages Schema, Security & Core Pages Migration", () => {
  let payload: Payload;
  let restGet: ReturnType<typeof REST_GET>;
  let ownerDoc: { id: string; email: string } | null = null;
  let createdOwnerForTest = false;
  const createdIds = {
    pages: [] as string[],
    users: [] as string[],
  };

  async function callRestGet(urlPath: string, slug: string[]): Promise<Response> {
    const req = new Request(`http://localhost:3001/api${urlPath}`, {
      method: "GET",
    });
    return restGet(req, { params: Promise.resolve({ slug }) });
  }

  before(async () => {
    const resolvedConfig = await configPromise;
    payload = await getPayload({ config: resolvedConfig });
    restGet = REST_GET(resolvedConfig);

    const existingOwner = await payload.find({
      collection: "users",
      where: {
        role: { equals: "OWNER" },
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });

    if (existingOwner.docs[0]) {
      ownerDoc = {
        id: String(existingOwner.docs[0].id),
        email: String(existingOwner.docs[0].email),
      };
    } else {
      const created = await payload.create({
        collection: "users",
        data: {
          name: `Phase5 Test Owner ${RUN_ID}`,
          email: `owner-${RUN_ID}@talentwavedigital.invalid`,
          password: `OwnerPass!${RUN_ID}A9`,
          role: "OWNER",
          isActive: true,
          permissions: buildDefaultTeamMemberPermissions(),
        },
        overrideAccess: true,
        context: { skipAudit: true },
      });
      ownerDoc = { id: String(created.id), email: String(created.email) };
      createdOwnerForTest = true;
      createdIds.users.push(ownerDoc.id);
    }
  });

  after(async () => {
    for (const pageId of createdIds.pages) {
      try {
        await payload.delete({
          collection: "pages",
          id: pageId,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore already-deleted pages
      }
    }
    if (createdOwnerForTest) {
      for (const userId of createdIds.users) {
        try {
          await payload.delete({
            collection: "users",
            id: userId,
            overrideAccess: true,
            context: { skipAudit: true },
          });
        } catch {
          // Ignore cleanup miss
        }
      }
    }
    await payload.destroy();
  });

  test("1. Pages collection schema includes blog-overview template, legalMeta, heroConfig, Twitter SEO fields, and all 20 blocks", () => {
    const blockSlugs = PAGE_BLOCKS.map((block) => block.slug);
    assert.deepEqual(blockSlugs, [
      "heroSection",
      "richContent",
      "imageTextSection",
      "imageGallery",
      "servicesShowcase",
      "featureGrid",
      "processSteps",
      "comparisonTable",
      "principleRows",
      "statisticsSection",
      "testimonialsSection",
      "caseShowcase",
      "pricingSection",
      "faqSection",
      "logoShowcase",
      "videoSection",
      "mediaShowcase",
      "callToAction",
      "newsletterSection",
      "contactFormSection",
    ]);

    const fieldNames = Pages.fields
      .map((f) => ("name" in f ? f.name : null))
      .filter((name): name is string => Boolean(name));
    assert.ok(fieldNames.includes("heroConfig"));
    assert.ok(fieldNames.includes("legalMeta"));
    assert.ok(fieldNames.includes("sections"));
    assert.ok(fieldNames.includes("seo"));

    const pageTemplateField = Pages.fields.find(
      (f) => "name" in f && f.name === "pageTemplate"
    );
    assert.ok(pageTemplateField && "options" in pageTemplateField);
    const optionValues = (
      pageTemplateField.options as Array<{ value: string } | string>
    ).map((opt) => (typeof opt === "string" ? opt : opt.value));
    assert.ok(optionValues.includes("home"));
    assert.ok(optionValues.includes("about"));
    assert.ok(optionValues.includes("services-overview"));
    assert.ok(optionValues.includes("blog-overview"));
    assert.ok(optionValues.includes("contact"));
    assert.ok(optionValues.includes("legal"));
    assert.ok(optionValues.includes("standard"));

    const collectFieldNames = (fields: unknown[]): string[] => {
      const names: string[] = [];
      for (const raw of fields) {
        if (!raw || typeof raw !== "object") continue;
        const field = raw as { name?: string; fields?: unknown[] };
        if (typeof field.name === "string") {
          names.push(field.name);
        }
        if (Array.isArray(field.fields)) {
          names.push(...collectFieldNames(field.fields));
        }
      }
      return names;
    };

    const seoField = Pages.fields.find((f) => "name" in f && f.name === "seo");
    assert.ok(seoField && "fields" in seoField);
    const seoSubNames = collectFieldNames(seoField.fields as unknown[]);
    assert.ok(seoSubNames.includes("twitterTitle"));
    assert.ok(seoSubNames.includes("twitterDescription"));
  });

  test("2. buildCorePagesSeedData covers all 7 core pages with verified content constraints", () => {
    const seeds = buildCorePagesSeedData();
    assert.equal(seeds.length, 7);
    assert.deepEqual(
      seeds.map((s) => s.slug),
      [...CORE_PAGE_SLUGS]
    );

    const home = seeds.find((s) => s.slug === "home");
    assert.ok(home);
    assert.equal(home.pageTemplate, "home");
    assert.ok(home.heroConfig);
    assert.equal(home.sections.some((b) => b.blockType === "caseShowcase"), false);
    const homeCategoryGrid = home.sections.find(
      (b) => b.blockType === "featureGrid" && b.layoutVariant === "services-pillars"
    );
    assert.ok(homeCategoryGrid && homeCategoryGrid.blockType === "featureGrid");
    assert.ok(Array.isArray(homeCategoryGrid.items));
    assert.equal(homeCategoryGrid.items.length, 5);

    const blog = seeds.find((s) => s.slug === "blog");
    assert.ok(blog);
    assert.equal(blog.pageTemplate, "blog-overview");
    const newsletter = blog.sections.find(
      (b) => b.blockType === "newsletterSection"
    );
    assert.ok(newsletter && newsletter.blockType === "newsletterSection");
    assert.equal(newsletter.isSubscriptionEnabled, false);

    const privacy = seeds.find((s) => s.slug === "privacy-policy");
    const terms = seeds.find((s) => s.slug === "terms");
    assert.equal(privacy?.pageTemplate, "legal");
    assert.equal(terms?.pageTemplate, "legal");
    assert.ok(privacy?.content);
    assert.ok(terms?.content);
    assert.ok(privacy?.legalMeta?.lastUpdatedLabel);
    assert.ok(terms?.legalMeta?.lastUpdatedLabel);
  });

  test("3. Public GET /api/pages?limit=2 defaults to depth=0, hides drafts, and never leaks publishedBy user data", async () => {
    assert.ok(ownerDoc);

    const publishedPage = await payload.create({
      collection: "pages",
      data: {
        title: `Public Security Check ${RUN_ID}`,
        slug: `p5-public-${RUN_ID}`,
        pageTemplate: "standard",
        summary: "Safe depth=0 payload test.",
        sections: [
          {
            blockType: "faqSection",
            heading: "Questions",
            faqs: [{ question: "Depth preserved?", answer: "Yes" }],
          },
        ],
        seo: {
          seoTitle: `Public Page SEO ${RUN_ID}`,
          metaDescription: "SEO description",
          twitterTitle: "Twitter Card Title",
          twitterDescription: "Twitter Card Desc",
        },
        editorialStatus: "published",
        _status: "published",
        publishedBy: ownerDoc.id,
        publishedAt: new Date().toISOString(),
      } as never,
      overrideAccess: true,
      context: { skipWorkflowCheck: true, skipAudit: true },
    });
    createdIds.pages.push(String(publishedPage.id));

    const draftPage = await payload.create({
      collection: "pages",
      data: {
        title: `Hidden Draft Check ${RUN_ID}`,
        slug: `p5-draft-${RUN_ID}`,
        pageTemplate: "standard",
        summary: "Draft Only Page",
        editorialStatus: "draft",
        _status: "draft",
      } as never,
      overrideAccess: true,
      context: { skipWorkflowCheck: true, skipAudit: true },
    });
    createdIds.pages.push(String(draftPage.id));

    const limitRes = await callRestGet("/pages?limit=2", ["pages"]);
    assert.equal(limitRes.status, 200);
    const limitJson = (await limitRes.json()) as {
      docs: Array<Record<string, unknown>>;
    };
    const serialized = JSON.stringify(limitJson);
    assert.equal(serialized.includes(ownerDoc.email), false);
    assert.equal(serialized.includes('"role":'), false);
    assert.equal(serialized.includes('"permissions":'), false);
    assert.equal(serialized.includes('"sessions":'), false);

    for (const doc of limitJson.docs) {
      if (doc.publishedBy !== null && doc.publishedBy !== undefined) {
        assert.equal(typeof doc.publishedBy, "string");
      }
    }

    const bySlugRes = await callRestGet(
      `/pages?where[slug][equals]=p5-public-${RUN_ID}&draft=true`,
      ["pages"]
    );
    assert.equal(bySlugRes.status, 200);
    const bySlugJson = (await bySlugRes.json()) as {
      docs: Array<Record<string, unknown>>;
    };
    assert.equal(bySlugJson.docs.length, 1);
    assert.equal(typeof bySlugJson.docs[0]?.publishedBy, "string");
    assert.equal(
      (bySlugJson.docs[0]?.seo as { twitterTitle?: string })?.twitterTitle,
      "Twitter Card Title"
    );

    const draftCheckRes = await callRestGet(
      `/pages?where[slug][equals]=p5-draft-${RUN_ID}&draft=true`,
      ["pages"]
    );
    assert.equal(draftCheckRes.status, 200);
    const draftCheckJson = (await draftCheckRes.json()) as {
      docs: Array<Record<string, unknown>>;
    };
    assert.equal(draftCheckJson.docs.length, 0);
  });

  test("4. runCorePagesMigration supports safe dry-run, idempotent create/skip, and explicit overwrite without duplicates", async () => {
    const testSlug = `p5-migrator-${RUN_ID}` as unknown as CorePageSlug;
    const testSeeds: CorePageSeed[] = [
      {
        title: `Test Seed ${RUN_ID}`,
        slug: testSlug,
        pageTemplate: "legal",
        summary: "Initial legal summary.",
        legalMeta: {
          badgeLabel: "LEGAL",
          lastUpdatedLabel: "December 2, 2026",
          showContactCard: true,
        },
        content: minimalLexicalDoc("Initial legal body copy."),
        sections: [],
        seo: {
          seoTitle: `Initial Title ${RUN_ID}`,
          metaDescription: "Initial description.",
          noIndex: false,
          noFollow: false,
        },
      },
    ];

    // 1) Dry-run leaves database untouched
    const dryRunReport = await runCorePagesMigration(payload, {
      execute: false,
      seeds: testSeeds,
    });
    assert.equal(dryRunReport.mode, "dry-run");
    assert.equal(dryRunReport.executedWrites, false);
    assert.equal(dryRunReport.summary.createdCount, 1);
    const afterDryRun = await payload.find({
      collection: "pages",
      where: { slug: { equals: testSlug } },
      limit: 5,
      overrideAccess: true,
    });
    assert.equal(afterDryRun.totalDocs, 0);

    // 2) Execute creates the missing published page
    const createReport = await runCorePagesMigration(payload, {
      execute: true,
      confirmExecute: true,
      seeds: testSeeds,
    });
    assert.equal(createReport.mode, "execute");
    assert.equal(createReport.executedWrites, true);
    assert.equal(createReport.summary.createdCount, 1);

    const afterCreate = await payload.find({
      collection: "pages",
      where: { slug: { equals: testSlug } },
      limit: 5,
      overrideAccess: true,
    });
    assert.equal(afterCreate.totalDocs, 1);
    const createdId = String(afterCreate.docs[0]?.id);
    createdIds.pages.push(createdId);

    // 3) Re-run without overwrite skips existing page and preserves ID
    const skipReport = await runCorePagesMigration(payload, {
      execute: true,
      confirmExecute: true,
      overwriteExisting: false,
      seeds: [
        {
          ...testSeeds[0],
          summary: "Should Not Overwrite",
        },
      ],
    });
    assert.equal(skipReport.summary.skippedCount, 1);
    assert.equal(skipReport.summary.updatedCount, 0);

    // 4) Re-run with overwriteExisting updates content while preserving record ID
    const overwriteReport = await runCorePagesMigration(payload, {
      execute: true,
      confirmExecute: true,
      overwriteExisting: true,
      seeds: [
        {
          ...testSeeds[0],
          summary: "Updated Legal Summary",
        },
      ],
    });
    assert.equal(overwriteReport.summary.updatedCount, 1);

    const afterOverwrite = await payload.find({
      collection: "pages",
      where: { slug: { equals: testSlug } },
      limit: 5,
      overrideAccess: true,
    });
    assert.equal(afterOverwrite.totalDocs, 1);
    assert.equal(String(afterOverwrite.docs[0]?.id), createdId);
    assert.equal(afterOverwrite.docs[0]?.summary, "Updated Legal Summary");
  });

  test("5. Publishing dispatch stays disabled by default and ignores draft-only edits", async () => {
    assert.equal(
      shouldDispatchPublishEvent({
        doc: { editorialStatus: "draft", _status: "draft" },
        previousDoc: { editorialStatus: "draft", _status: "draft" },
      }),
      false
    );
    assert.equal(
      shouldDispatchPublishEvent({
        doc: { editorialStatus: "published", _status: "published" },
        previousDoc: { editorialStatus: "draft", _status: "draft" },
      }),
      true
    );
    assert.equal(
      shouldDispatchPublishEvent({
        doc: { editorialStatus: "draft", _status: "draft" },
        previousDoc: { editorialStatus: "published", _status: "published" },
      }),
      true
    );

    let called = false;
    const disabledRes = await dispatchGitHubPublishEvent({
      resource: "pages",
      slug: "about",
      action: "publish",
      fetchFn: async () => {
        called = true;
        return new Response(null, { status: 204 });
      },
    });
    assert.equal(disabledRes.dispatched, false);
    assert.equal(disabledRes.reason, "disabled");
    assert.equal(called, false);

    const enabledRes = await dispatchGitHubPublishEvent({
      resource: "pages",
      slug: "about",
      action: "publish",
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: true,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "test-token",
      },
      fetchFn: async () => {
        called = true;
        return new Response(null, { status: 204 });
      },
    });
    assert.equal(enabledRes.dispatched, true);
    assert.equal(enabledRes.reason, "dispatched");
    assert.equal(called, true);

    // WebsiteSettings global dispatch respects publish RBAC and internal context flags
    assert.ok((WebsiteSettings.hooks?.afterChange?.length ?? 0) >= 2);
    assert.equal(
      shouldDispatchGlobalPublishEvent({
        user: {
          id: "u1",
          role: "TEAM_MEMBER",
          isActive: true,
          permissions: buildDefaultTeamMemberPermissions(),
        },
      }),
      false
    );
    assert.equal(
      shouldDispatchGlobalPublishEvent({
        user: { id: "u2", role: "OWNER", isActive: true },
        context: { skipPublishDispatch: true },
      }),
      false
    );
    assert.equal(
      shouldDispatchGlobalPublishEvent({
        user: { id: "u2", role: "OWNER", isActive: true },
      }),
      true
    );
  });
});
