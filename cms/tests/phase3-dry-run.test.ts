import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { PrismaClient } from "@prisma/client";
import { getPayload, type Payload } from "payload";
import configPromise from "../src/payload.config";
import { runLegacyMigration } from "../src/lib/migration/legacyMigrator";

describe("Phase 3 Read-Only Legacy Migration Dry-Run", () => {
  let prisma: PrismaClient;
  let payload: Payload;

  before(async () => {
    prisma = new PrismaClient();
    const resolvedConfig = await configPromise;
    payload = await getPayload({ config: resolvedConfig });
  });

  after(async () => {
    await prisma.$disconnect();
    await payload.destroy();
  });

  test("Dry-run validates complete legacy inventory without writing to talentwave_payload or talentwave_cms", async () => {
    const preServices = await payload.count({ collection: "services", overrideAccess: true });
    const preBlogs = await payload.count({ collection: "blog-posts", overrideAccess: true });
    const preCats = await payload.count({ collection: "blog-categories", overrideAccess: true });
    const preMedia = await payload.count({ collection: "media", overrideAccess: true });
    const preAudits = await payload.count({ collection: "audit-logs", overrideAccess: true });

    const report = await runLegacyMigration(prisma, payload, { execute: false });

    assert.equal(report.mode, "dry-run");
    assert.equal(report.executedWrites, false);
    assert.equal(report.schemaCompatible, true);
    assert.equal(report.blockers.length, 0);

    // Expected source inventory assertions
    assert.equal(report.sourceCounts.services, 11);
    assert.equal(report.editorialStatusCheck.servicesByTargetStatus.published, 11);
    assert.equal(report.sourceCounts.blogPosts, 6);
    assert.equal(report.sourceCounts.blogPostsPublished, 5);
    assert.equal(report.sourceCounts.blogPostsDraft, 1);
    assert.equal(report.sourceCounts.blogCategories, 7);
    assert.equal(report.sourceCounts.siteSettings, 1);
    assert.equal(report.sourceCounts.serviceFaqs, 55);
    assert.equal(report.sourceCounts.serviceChallenges, 44);
    assert.equal(report.sourceCounts.serviceCapabilities, 44);
    assert.equal(report.sourceCounts.serviceDeliverables, 44);
    assert.equal(report.sourceCounts.serviceProcessSteps, 44);
    assert.equal(report.sourceCounts.serviceReasons, 44);
    assert.equal(report.sourceCounts.serviceRelatedLinks, 33);
    assert.equal(report.sourceCounts.blogRelatedLinks, 10);

    // Media preflight & deduplication
    assert.equal(report.mediaReport.uniqueBlogCoverFiles, 5);
    assert.equal(report.mediaReport.totalBlogImageReferences, 6);
    assert.equal(report.mediaReport.deduplicatedShareCount, 1);
    assert.equal(report.mediaReport.allValidBlogCovers, true);
    assert.ok(
      report.mediaReport.brandAssetFiles.some(
        (b) => b.sourcePath === "/icon.svg" && b.payloadValid === false
      )
    );
    assert.ok(
      report.mediaReport.brandAssetFiles.some(
        (b) => b.sourcePath === "/images/logo.png" && b.payloadValid === true
      )
    );

    // Relationships, editorial status & SEO
    assert.equal(report.relationshipReport.blogCategoryMatches.length, 6);
    assert.equal(report.relationshipReport.serviceRelatedLinks.resolved, 33);
    assert.equal(report.relationshipReport.serviceRelatedLinks.missing.length, 0);
    assert.equal(report.relationshipReport.blogRelatedLinks.resolved, 10);
    assert.equal(report.relationshipReport.blogRelatedLinks.missing.length, 0);
    assert.equal(report.seoReport.allWithinPayloadLimits, true);
    assert.equal(report.editorialStatusCheck.draftPostConfirmedDraft, true);
    assert.equal(
      report.editorialStatusCheck.draftPostSlug,
      "internal-market-architecture-draft-only"
    );

    // Lexical previews present
    assert.ok(report.lexicalPreviews.samplePublishedBlog);
    assert.ok(report.lexicalPreviews.sampleService);

    // Zero writes occurred in destination DB
    assert.deepEqual(
      report.destinationPostStateCounts,
      report.destinationPreStateCounts
    );

    const postServices = await payload.count({ collection: "services", overrideAccess: true });
    const postBlogs = await payload.count({ collection: "blog-posts", overrideAccess: true });
    const postCats = await payload.count({ collection: "blog-categories", overrideAccess: true });
    const postMedia = await payload.count({ collection: "media", overrideAccess: true });
    const postAudits = await payload.count({ collection: "audit-logs", overrideAccess: true });

    assert.equal(postServices.totalDocs, preServices.totalDocs);
    assert.equal(postBlogs.totalDocs, preBlogs.totalDocs);
    assert.equal(postCats.totalDocs, preCats.totalDocs);
    assert.equal(postMedia.totalDocs, preMedia.totalDocs);
    assert.equal(postAudits.totalDocs, preAudits.totalDocs);
  });
});
