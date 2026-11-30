import "dotenv/config";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { PrismaClient } from "@prisma/client";
import { getPayload, type Payload } from "payload";
import sharp from "sharp";
import configPromise from "../src/payload.config";
import { runLegacyMigration } from "../src/lib/migration/legacyMigrator";
import {
  buildMediaCacheKey,
  buildTwoPassMigrationOrder,
  createEmptyManifest,
  findExistingDocumentId,
  findExistingMediaBySourceOrHash,
  loadMappingManifest,
  resolveBlogCategoryId,
  resolveRelatedIdsBySlugs,
  saveMappingManifest,
} from "../src/lib/migration/idMapper";
import {
  convertLegacyBlogToLexical,
  convertLegacyServiceToLexical,
  parseReadingTimeMinutes,
} from "../src/lib/migration/lexicalConverter";

const RUN_ID = `p3_${Date.now().toString(36)}`;

describe("Phase 3 Schema Preparation, Lexical Conversion & Two-Pass Mapping", () => {
  let payload: Payload;
  let tempDir = "";
  const testStartIso = new Date().toISOString();
  const createdIds = {
    users: [] as string[],
    categories: [] as string[],
    services: [] as string[],
    blogPosts: [] as string[],
    media: [] as string[],
  };

  before(async () => {
    const resolvedConfig = await configPromise;
    payload = await getPayload({ config: resolvedConfig });
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "tw-migration-test-"));
  });

  after(async () => {
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
    for (const id of createdIds.blogPosts) {
      try {
        await payload.delete({
          collection: "blog-posts",
          id,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore cleanup miss
      }
    }
    for (const id of createdIds.services) {
      try {
        await payload.delete({
          collection: "services",
          id,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore cleanup miss
      }
    }
    for (const id of createdIds.categories) {
      try {
        await payload.delete({
          collection: "blog-categories",
          id,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore cleanup miss
      }
    }
    for (const id of createdIds.media) {
      try {
        await payload.delete({
          collection: "media",
          id,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore cleanup miss
      }
    }

    await payload.db.pool.query(
      `DELETE FROM audit_logs WHERE timestamp >= $1`,
      [testStartIso]
    );
    for (const userId of [...createdIds.users].reverse()) {
      try {
        await payload.db.pool.query(`DELETE FROM users WHERE id = $1`, [userId]);
      } catch {
        // Ignore
      }
    }
    await payload.destroy();
  });

  test("1. Lexical AST converter preserves TOC, section anchors, lists, quotes, callouts, and deterministic IDs", () => {
    assert.equal(parseReadingTimeMinutes("6 min read"), 6);
    assert.equal(parseReadingTimeMinutes("4 min read"), 4);
    assert.equal(parseReadingTimeMinutes(undefined), 5);

    const input = {
      introduction: "Paragraph one intro.\n\nParagraph two intro.",
      tableOfContents: [
        { id: "semantic-shift", label: "The Shift to Semantic Entity Retrieval" },
        { id: "technical-foundations", label: "Core Web Vitals & Crawl Budget" },
      ],
      sections: [
        {
          sectionId: "technical_foundations",
          heading: "Foundations: Core Web Vitals",
          paragraphs: ["First technical paragraph."],
          bulletPoints: ["SSR semantic HTML", "JSON-LD entity graph"],
          quote: null,
          keyTakeaway: null,
          orderIndex: 1,
        },
        {
          sectionId: "semantic-shift",
          heading: "The Shift to Semantic Entity Retrieval",
          paragraphs: ["Semantic graph overview."],
          bulletPoints: [],
          quote: "Generic synthesis is dead.",
          keyTakeaway: "Structure content cleanly around verifiable entities.",
          orderIndex: 0,
        },
      ],
    };

    const runA = convertLegacyBlogToLexical(input);
    const runB = convertLegacyBlogToLexical(input);
    assert.deepEqual(runA, runB);

    assert.equal(runA.stats.paragraphCount, 4);
    assert.equal(runA.stats.headingCount, 2);
    assert.equal(runA.stats.anchorCount, 2);
    assert.equal(runA.stats.listCount, 1);
    assert.equal(runA.stats.quoteCount, 1);
    assert.equal(runA.stats.calloutCount, 1);
    assert.deepEqual(runA.tableOfContents, [
      { anchorId: "semantic-shift", label: "The Shift to Semantic Entity Retrieval" },
      { anchorId: "technicalfoundations", label: "Foundations: Core Web Vitals" },
      { anchorId: "technical-foundations", label: "Core Web Vitals & Crawl Budget" },
    ]);

    // Check section orderIndex=0 comes before orderIndex=1
    const firstBlock = runA.lexicalState.root.children[2];
    assert.equal(firstBlock?.type, "block");
    if (firstBlock?.type === "block") {
      assert.equal(firstBlock.fields.blockType, "sectionAnchor");
      assert.equal(firstBlock.fields.anchorId, "semantic-shift");
    }

    const svcLexical = convertLegacyServiceToLexical({
      positioningStatement: "Data-driven acquisition.",
      heroSupportingCopy: "Engineered for contribution margin.",
      heroCapabilities: ["Paid Search", "Paid Social"],
      challengesHeading: "The Business Challenge",
      challengesDesc: "Rising CAC across fragmented platforms.",
    });
    assert.ok(svcLexical.root.children.length >= 5);
  });

  test("2. ID mapper handles atomic manifests, category lookup, and two-pass slug resolution", async () => {
    const manifestPath = path.join(tempDir, "manifest.json");
    const empty = await loadMappingManifest(manifestPath);
    assert.equal(empty.sourceDatabase, "talentwave_cms");
    assert.equal(empty.destinationDatabase, "talentwave_payload");

    const updated = createEmptyManifest();
    updated.mediaByKey[buildMediaCacheKey("/images/hero-fallback/stage-0-sculpture.webp", "ABC123")] = {
      sourcePath: "/images/hero-fallback/stage-0-sculpture.webp",
      sha256: "abc123",
      payloadId: "uuid-media-1",
      filename: "stage-0-sculpture.webp",
      updatedAt: new Date().toISOString(),
    };
    await saveMappingManifest(manifestPath, updated);

    const reloaded = await loadMappingManifest(manifestPath);
    assert.equal(
      reloaded.mediaByKey["/images/hero-fallback/stage-0-sculpture.webp::abc123"]?.payloadId,
      "uuid-media-1"
    );

    const resolvedCat = resolveBlogCategoryId(
      [{ id: "cat-uuid-1", name: "SEO", slug: "seo" }],
      "seo"
    );
    assert.equal(resolvedCat, "cat-uuid-1");
    assert.throws(() => resolveBlogCategoryId([], "Unknown"));

    const slugMap = new Map<string, string>([
      ["google-ads", "uuid-g"],
      ["meta-ads", "uuid-m"],
    ]);
    const rels = resolveRelatedIdsBySlugs(
      ["google-ads", "self-slug", "missing-slug", "meta-ads", "google-ads"],
      slugMap,
      "self-slug"
    );
    assert.deepEqual(rels.resolvedIds, ["uuid-g", "uuid-m"]);
    assert.deepEqual(rels.missingSlugs, ["missing-slug"]);

    assert.equal(buildTwoPassMigrationOrder().length, 8);
  });

  test("3. Destination schema accepts full structured Service, BlogPost with 84-char SEO, and Media SHA-256", async () => {
    const owner = await payload.create({
      collection: "users",
      data: {
        name: "Schema Test Owner",
        email: `schema-owner-${RUN_ID}@test.talentwavedigital.invalid`,
        password: `SchemaPass!${RUN_ID}A1`,
        role: "OWNER",
        isActive: true,
      },
      overrideAccess: true,
      context: { allowProvisionScript: true },
    });
    createdIds.users.push(String(owner.id));

    const pngBuf = await sharp({
      create: {
        width: 20,
        height: 20,
        channels: 3,
        background: { r: 12, g: 192, b: 253 },
      },
    })
      .png()
      .toBuffer();

    const uploadedMedia = await payload.create({
      collection: "media",
      data: {
        altText: "Abstract architecture verification visual",
        sourcePath: `/images/hero-fallback/test-${RUN_ID}.png`,
      },
      file: {
        data: pngBuf,
        mimetype: "image/png",
        name: `test-${RUN_ID}.png`,
        size: pngBuf.length,
      },
      user: owner,
      overrideAccess: false,
    });
    createdIds.media.push(String(uploadedMedia.id));
    assert.ok(uploadedMedia.sha256 && uploadedMedia.sha256.length === 64);

    const matchedMediaId = await findExistingMediaBySourceOrHash(
      payload,
      `/images/hero-fallback/test-${RUN_ID}.png`,
      uploadedMedia.sha256
    );
    assert.equal(matchedMediaId, String(uploadedMedia.id));

    const category = await payload.create({
      collection: "blog-categories",
      data: {
        name: `AI & Automation ${RUN_ID}`,
        slug: `ai-automation-${RUN_ID}`,
        legacyId: `cmw_cat_${RUN_ID}`,
        sortOrder: 6,
      },
      user: owner,
      overrideAccess: false,
    });
    createdIds.categories.push(String(category.id));

    // Legacy Service with 83-char seoTitle, 166-char metaDescription, and all structured groups
    const longServiceTitle = "A".repeat(83);
    const longServiceDesc = "D".repeat(166);
    const service = await payload.create({
      collection: "services",
      data: {
        title: "AI & Workflow Automation",
        shortTitle: "AI & Automation",
        slug: `ai-workflow-${RUN_ID}`,
        legacyId: `cmw_svc_${RUN_ID}`,
        category: "Automation & Lifecycle",
        categoryNumber: "03",
        serviceNumber: "09",
        shortDescription: "Custom AI agents and autonomous CRM workflows.",
        heroSupportingCopy: "Engineering deterministic operational pipelines.",
        heroCapabilities: [{ capability: "WhatsApp Cloud API" }],
        fullDescription: convertLegacyServiceToLexical({
          positioningStatement: "Custom AI agents.",
          heroSupportingCopy: "Operational pipelines.",
          heroCapabilities: ["WhatsApp Cloud API"],
        }),
        icon: "Cpu",
        visualIdentity: {
          accentColor: "#0CC0FD",
          ambientGlow: "rgba(12, 192, 253, 0.15)",
          diagramType: "workflow",
        },
        challengesSection: {
          eyebrow: "THE BUSINESS CHALLENGE",
          heading: "Manual Lead Triage Bottlenecks",
          description: "Leads stall between channels.",
        },
        challenges: [
          {
            title: "Delayed Lead Response",
            symptom: "Slow Speed-to-Lead",
            description: "Manual routing delays outreach.",
          },
        ],
        capabilitiesSection: {
          eyebrow: "OUR SOLUTION",
          heading: "Autonomous Pipelines",
          description: "Verified workflow orchestration.",
        },
        features: [
          {
            title: "CRM Enrichment",
            description: "Automated data verification.",
            tags: [{ tag: "Webhooks" }, { tag: "Zod" }],
          },
        ],
        deliverablesSection: {
          eyebrow: "DELIVERABLES",
          heading: "Production Assets",
          description: "Fully documented systems.",
        },
        deliverables: [
          {
            title: "Workflow Architecture",
            category: "Engineering",
            format: "JSON + Runbook",
            description: "Retry-safe worker orchestration.",
            items: [{ item: "Dead-letter queue monitoring" }],
          },
        ],
        approachSection: {
          eyebrow: "OUR APPROACH",
          heading: "Phased Automation",
          description: "Four-stage rollout.",
        },
        processSteps: [
          {
            stepNumber: "01",
            title: "Audit",
            tagline: "Map manual bottlenecks",
            description: "Inspect CRM events.",
            outcome: "Verified event schema",
          },
        ],
        whySection: {
          eyebrow: "WHY TALENTWAVE",
          heading: "Deterministic Systems",
          description: "Built with verification.",
        },
        benefits: [
          {
            title: "Auditable Execution",
            description: "No silent webhook drops.",
            practicalValue: "100% CRM state trace",
          },
        ],
        faqsSection: {
          eyebrow: "FREQUENTLY ASKED QUESTIONS",
          heading: "Common Questions",
        },
        faqs: [{ question: "Do we own the workflows?", answer: "Yes, full ownership." }],
        sortOrder: 8,
        editorialStatus: "published",
        seo: {
          seoTitle: longServiceTitle,
          metaDescription: longServiceDesc,
          seoKeywords: [{ keyword: "AI automation" }, { keyword: "WhatsApp CRM" }],
        },
      },
      user: owner,
      overrideAccess: false,
    });
    createdIds.services.push(String(service.id));
    assert.equal(service.legacyId, `cmw_svc_${RUN_ID}`);
    assert.equal(service.seo?.seoTitle?.length, 83);
    assert.equal(service.seo?.metaDescription?.length, 166);

    const foundServiceId = await findExistingDocumentId(
      payload,
      "services",
      `cmw_svc_${RUN_ID}`,
      `ai-workflow-${RUN_ID}`
    );
    assert.equal(foundServiceId, String(service.id));

    // Legacy BlogPost with 84-char seoTitle, 214-char metaDescription, authorDisplayName/Role, TOC
    const convertedBlog = convertLegacyBlogToLexical({
      introduction: "Introduction copy.",
      tableOfContents: [{ id: "beyond-chatbots", label: "Beyond Superficial Chatbots" }],
      sections: [
        {
          sectionId: "beyond-chatbots",
          heading: "Beyond Superficial Chatbots",
          paragraphs: ["Deterministic automation in action."],
          bulletPoints: ["CRM Enrichment", "SLA Routing"],
          quote: null,
          keyTakeaway: "Always measure pipeline throughput.",
          orderIndex: 0,
        },
      ],
    });

    const blogPost = await payload.create({
      collection: "blog-posts",
      data: {
        title: "Autonomous Marketing Workflows: Practical AI Deployments",
        slug: `autonomous-ai-${RUN_ID}`,
        legacyId: `cmw_post_${RUN_ID}`,
        excerpt: "Moving beyond superficial AI chatbots.",
        featuredImage: uploadedMedia.id,
        category: category.id,
        author: owner.id,
        authorDisplayName: "Talentwave Editorial Team",
        authorRole: "Automation & Revenue Operations",
        readingTime: parseReadingTimeMinutes("8 min read"),
        tableOfContents: convertedBlog.tableOfContents,
        content: convertedBlog.lexicalState,
        editorialStatus: "published",
        seo: {
          seoTitle: "S".repeat(84),
          metaDescription: "M".repeat(214),
        },
      },
      user: owner,
      overrideAccess: false,
    });
    createdIds.blogPosts.push(String(blogPost.id));
    assert.equal(blogPost.authorDisplayName, "Talentwave Editorial Team");
    assert.equal(blogPost.readingTime, 8);
    assert.equal(blogPost.seo?.seoTitle?.length, 84);
    assert.equal(blogPost.seo?.metaDescription?.length, 214);

    // Enforce new bounds (101 / 251 chars must still fail validation cleanly)
    await assert.rejects(() =>
      payload.create({
        collection: "blog-categories",
        data: {
          name: `Overflow Check ${RUN_ID}`,
          slug: `overflow-${RUN_ID}`,
          seo: {
            seoTitle: "X".repeat(101),
            metaDescription: "Y".repeat(251),
          },
        },
        user: owner,
        overrideAccess: false,
      })
    );
  });

  test("4. Legacy migration dry-run validates full inventory cleanly without mutating destination DB", async () => {
    const prisma = new PrismaClient();
    try {
      const report = await runLegacyMigration(prisma, payload, {
        execute: false,
      });

      assert.equal(report.mode, "dry-run");
      assert.equal(report.executedWrites, false);
      assert.equal(report.databases.source, "talentwave_cms");
      assert.equal(report.databases.destination, "talentwave_payload");
      assert.deepEqual(
        report.destinationPostStateCounts,
        report.destinationPreStateCounts
      );

      assert.equal(report.sourceCounts.services, 11);
      assert.equal(report.sourceCounts.blogPosts, 6);
      assert.equal(report.sourceCounts.blogPostsPublished, 5);
      assert.equal(report.sourceCounts.blogPostsDraft, 1);
      assert.equal(report.sourceCounts.blogCategories, 7);
      assert.equal(report.sourceCounts.siteSettings, 1);
      assert.equal(report.sourceCounts.distinctBlogCoverImages, 5);
      assert.equal(report.sourceCounts.serviceFaqs, 55);
      assert.equal(report.sourceCounts.serviceChallenges, 44);
      assert.equal(report.sourceCounts.serviceCapabilities, 44);
      assert.equal(report.sourceCounts.serviceDeliverables, 44);
      assert.equal(report.sourceCounts.serviceProcessSteps, 44);
      assert.equal(report.sourceCounts.serviceReasons, 44);
      assert.equal(report.sourceCounts.serviceRelatedLinks, 33);
      assert.equal(report.sourceCounts.blogRelatedLinks, 10);

      assert.equal(report.schemaCompatible, true);
      assert.equal(report.seoReport.allWithinPayloadLimits, true);
      assert.equal(report.mediaReport.allValidBlogCovers, true);
      assert.equal(report.mediaReport.deduplicatedShareCount, 1);
      assert.equal(report.relationshipReport.serviceRelatedLinks.missing.length, 0);
      assert.equal(report.relationshipReport.blogRelatedLinks.missing.length, 0);
      assert.equal(report.editorialStatusCheck.draftPostConfirmedDraft, true);
      assert.ok(report.lexicalPreviews.samplePublishedBlog);
      assert.ok(report.lexicalPreviews.sampleService);
    } finally {
      await prisma.$disconnect();
    }
  });
});
