import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { getPayload, type Payload, type PayloadRequest } from "payload";
import configPromise from "../src/payload.config";
import { AuditLogs } from "../src/collections/AuditLogs";
import {
  clearDispatchDedupeCacheForTests,
  dispatchGitHubPublishEvent,
  executePublishDispatchWithAudit,
  resolveWebhookAuditAction,
  retryFailedPublishDispatch,
  shouldDispatchDeletePublishEvent,
} from "../src/lib/publishing/dispatch";

const RUN_ID = `p5hook-${Date.now().toString(36)}`;

function createSyntheticReq(payload: Payload, user: PayloadRequest["user"]): PayloadRequest {
  return {
    payload,
    user,
    context: {},
  } as unknown as PayloadRequest;
}

describe("Phase 5 — Publishing Webhook Audit Logging & Published-Content Deletion", () => {
  let payload: Payload;
  let ownerDoc: PayloadRequest["user"] | null = null;
  const createdIds = {
    pages: [] as string[],
    portfolioProjects: [] as string[],
    blogCategories: [] as string[],
  };

  before(async () => {
    const resolvedConfig = await configPromise;
    payload = await getPayload({ config: resolvedConfig });

    const existingOwner = await payload.find({
      collection: "users",
      where: {
        and: [{ role: { equals: "OWNER" } }, { isActive: { equals: true } }],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    assert.ok(existingOwner.docs[0], "Expected an active OWNER user in local test DB");
    ownerDoc = existingOwner.docs[0] as unknown as PayloadRequest["user"];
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
    for (const id of createdIds.portfolioProjects) {
      await payload
        .delete({
          collection: "portfolio-projects",
          id,
          overrideAccess: true,
          context: { skipAudit: true, skipPublishDispatch: true },
        })
        .catch(() => {});
    }
    for (const id of createdIds.blogCategories) {
      await payload
        .delete({
          collection: "blog-categories",
          id,
          overrideAccess: true,
          context: { skipAudit: true, skipPublishDispatch: true },
        })
        .catch(() => {});
    }
    await payload.destroy();
  });

  test("1. AuditLogs schema registers structured webhook action types and metadata JSON field", () => {
    const actionField = AuditLogs.fields.find(
      (f) => "name" in f && f.name === "action"
    ) as { options?: Array<{ value: string }> } | undefined;
    const actionValues = new Set((actionField?.options ?? []).map((o) => o.value));

    for (const expected of [
      "PUBLISH_WEBHOOK_DISPATCHED",
      "PUBLISH_WEBHOOK_FAILED",
      "PUBLISH_WEBHOOK_DISABLED",
      "PUBLISH_WEBHOOK_UNCONFIGURED",
    ]) {
      assert.ok(actionValues.has(expected), `Missing AuditLogs action enum option: ${expected}`);
    }

    const metadataField = AuditLogs.fields.find(
      (f) => "name" in f && f.name === "metadata"
    );
    assert.ok(metadataField, "Expected additive metadata json field on AuditLogs");
  });

  test("2. executePublishDispatchWithAudit persists structured AuditLogs for dispatched, failed, disabled, and unconfigured outcomes", async () => {
    assert.ok(ownerDoc);
    const req = createSyntheticReq(payload, ownerDoc);

    // 2a. Dispatched (HTTP 204)
    const dispatchedRes = await executePublishDispatchWithAudit({
      req,
      resource: "pages",
      recordId: `test-dispatched-${RUN_ID}`,
      slug: `dispatched-${RUN_ID}`,
      action: "publish",
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: true,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "ghp_superSecretTokenShouldNeverBeLogged123",
      },
      fetchFn: async () => new Response(null, { status: 204 }),
    });
    assert.equal(dispatchedRes.dispatched, true);
    assert.equal(dispatchedRes.reason, "dispatched");
    assert.equal(dispatchedRes.statusCode, 204);

    // 2b. Failed (HTTP 422)
    const failedHttpRes = await executePublishDispatchWithAudit({
      req,
      resource: "blog-posts",
      recordId: `test-failed-http-${RUN_ID}`,
      slug: `failed-http-${RUN_ID}`,
      action: "update",
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: true,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "ghp_superSecretTokenShouldNeverBeLogged123",
      },
      fetchFn: async () => new Response("Unprocessable Entity", { status: 422 }),
    });
    assert.equal(failedHttpRes.dispatched, false);
    assert.equal(failedHttpRes.reason, "failed");
    assert.equal(failedHttpRes.statusCode, 422);

    // 2c. Failed (Network Exception)
    const failedNetworkRes = await executePublishDispatchWithAudit({
      req,
      resource: "services",
      recordId: `test-failed-net-${RUN_ID}`,
      slug: `failed-net-${RUN_ID}`,
      action: "unpublish",
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: true,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "ghp_superSecretTokenShouldNeverBeLogged123",
      },
      fetchFn: async () => {
        throw new Error("ECONNREFUSED simulated network failure");
      },
    });
    assert.equal(failedNetworkRes.dispatched, false);
    assert.equal(failedNetworkRes.reason, "failed");
    assert.equal(failedNetworkRes.statusCode, undefined);

    // 2d. Disabled (Default safety posture)
    const disabledRes = await executePublishDispatchWithAudit({
      req,
      resource: "portfolio-projects",
      recordId: `test-disabled-${RUN_ID}`,
      slug: `disabled-${RUN_ID}`,
      action: "delete",
      eventType: "portfolio_publish",
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: false,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "",
      },
    });
    assert.equal(disabledRes.dispatched, false);
    assert.equal(disabledRes.reason, "disabled");
    assert.equal(disabledRes.eventType, "portfolio_publish");

    // 2e. Unconfigured (enabled=true but PAT missing)
    const unconfiguredRes = await executePublishDispatchWithAudit({
      req,
      resource: "pages",
      recordId: `test-unconfigured-${RUN_ID}`,
      slug: `unconfigured-${RUN_ID}`,
      action: "publish",
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: true,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "",
      },
    });
    assert.equal(unconfiguredRes.dispatched, false);
    assert.equal(unconfiguredRes.reason, "unconfigured");

    // Inspect persisted AuditLogs rows in Postgres
    const auditLogs = await payload.find({
      collection: "audit-logs",
      where: {
        recordId: {
          in: [
            `test-dispatched-${RUN_ID}`,
            `test-failed-http-${RUN_ID}`,
            `test-failed-net-${RUN_ID}`,
            `test-disabled-${RUN_ID}`,
            `test-unconfigured-${RUN_ID}`,
          ],
        },
      },
      limit: 10,
      overrideAccess: true,
    });
    assert.equal(auditLogs.docs.length, 5);

    const byRecordId = new Map(
      auditLogs.docs.map((doc) => [
        String(doc.recordId),
        doc as unknown as Record<string, unknown>,
      ])
    );

    const dispatchedAudit = byRecordId.get(`test-dispatched-${RUN_ID}`)!;
    assert.equal(dispatchedAudit.action, "PUBLISH_WEBHOOK_DISPATCHED");
    assert.equal((dispatchedAudit.metadata as Record<string, unknown>)?.httpStatus, 204);
    assert.equal((dispatchedAudit.metadata as Record<string, unknown>)?.eventType, "cms_publish");
    assert.equal(
      JSON.stringify(dispatchedAudit).includes("ghp_superSecretTokenShouldNeverBeLogged123"),
      false,
      "GitHub PAT must never appear in AuditLogs"
    );

    const failedHttpAudit = byRecordId.get(`test-failed-http-${RUN_ID}`)!;
    assert.equal(failedHttpAudit.action, "PUBLISH_WEBHOOK_FAILED");
    assert.equal((failedHttpAudit.metadata as Record<string, unknown>)?.httpStatus, 422);

    const failedNetAudit = byRecordId.get(`test-failed-net-${RUN_ID}`)!;
    assert.equal(failedNetAudit.action, "PUBLISH_WEBHOOK_FAILED");
    assert.equal((failedNetAudit.metadata as Record<string, unknown>)?.httpStatus, null);
    assert.match(
      String((failedNetAudit.metadata as Record<string, unknown>)?.errorMessage),
      /ECONNREFUSED/
    );

    const disabledAudit = byRecordId.get(`test-disabled-${RUN_ID}`)!;
    assert.equal(disabledAudit.action, "PUBLISH_WEBHOOK_DISABLED");
    assert.equal((disabledAudit.metadata as Record<string, unknown>)?.triggerAction, "delete");
    assert.equal((disabledAudit.metadata as Record<string, unknown>)?.eventType, "portfolio_publish");

    const unconfiguredAudit = byRecordId.get(`test-unconfigured-${RUN_ID}`)!;
    assert.equal(unconfiguredAudit.action, resolveWebhookAuditAction("unconfigured"));
  });

  test("3. Collection delete hooks dispatch & audit ONLY when deleting published records (never drafts)", async () => {
    assert.ok(ownerDoc);
    assert.equal(
      shouldDispatchDeletePublishEvent({
        doc: { editorialStatus: "draft", _status: "draft" },
      }),
      false
    );
    assert.equal(
      shouldDispatchDeletePublishEvent({
        doc: { editorialStatus: "published", _status: "published" },
      }),
      true
    );

    // 3a. Create and delete a DRAFT page -> should emit DELETE audit log only (no webhook audit log)
    const draftSlug = `phase5-draft-del-${RUN_ID}`;
    const draftPage = await payload.create({
      collection: "pages",
      user: ownerDoc as unknown as PayloadRequest["user"],
      data: {
        title: `Draft Del ${RUN_ID}`,
        slug: draftSlug,
        pageTemplate: "standard",
        editorialStatus: "draft",
        _status: "draft",
        seo: {
          seoTitle: "Draft Deletion Test",
          metaDescription: "Should not trigger webhook audit on delete.",
        },
      },
      overrideAccess: true,
    });
    const draftPageId = String(draftPage.id);
    createdIds.pages.push(draftPageId);

    await payload.delete({
      collection: "pages",
      id: draftPageId,
      user: ownerDoc as unknown as PayloadRequest["user"],
      overrideAccess: true,
    });

    const draftLogs = await payload.find({
      collection: "audit-logs",
      where: {
        recordId: { equals: draftPageId },
        resource: { equals: "pages" },
      },
      limit: 10,
      overrideAccess: true,
    });
    const draftActions = draftLogs.docs.map((d) => d.action);
    assert.ok(draftActions.includes("DELETE"));
    assert.equal(
      draftActions.some((a) => String(a).startsWith("PUBLISH_WEBHOOK_")),
      false,
      "Deleting a draft page must not invoke publish webhook"
    );

    // 3b. Create, publish, and delete a PUBLISHED page -> should emit DELETE + PUBLISH_WEBHOOK_DISABLED
    const pubSlug = `phase5-pub-del-${RUN_ID}`;
    const pubPage = await payload.create({
      collection: "pages",
      user: ownerDoc as unknown as PayloadRequest["user"],
      data: {
        title: `Published Del ${RUN_ID}`,
        slug: pubSlug,
        pageTemplate: "standard",
        editorialStatus: "published",
        _status: "published",
        seo: {
          seoTitle: "Published Deletion Test",
          metaDescription: "Must record delete webhook audit log on deletion.",
        },
      },
      overrideAccess: true,
    });
    const pubPageId = String(pubPage.id);
    createdIds.pages.push(pubPageId);

    await payload.delete({
      collection: "pages",
      id: pubPageId,
      user: ownerDoc as unknown as PayloadRequest["user"],
      overrideAccess: true,
    });

    const pubLogs = await payload.find({
      collection: "audit-logs",
      where: {
        recordId: { equals: pubPageId },
        resource: { equals: "pages" },
      },
      limit: 20,
      overrideAccess: true,
    });

    const webhookDeleteAudit = pubLogs.docs.find(
      (d) =>
        d.action === "PUBLISH_WEBHOOK_DISABLED" &&
        (d as unknown as { metadata?: { triggerAction?: string } }).metadata?.triggerAction ===
          "delete"
    );
    assert.ok(webhookDeleteAudit, "Deleting a published page must log webhook delete audit entry");
    assert.equal(
      (webhookDeleteAudit as unknown as { metadata?: { eventType?: string } }).metadata?.eventType,
      "cms_publish"
    );

    // 3c. Create and delete a PUBLISHED portfolio project -> isolates eventType to portfolio_publish
    const pfSlug = `phase5-pf-del-${RUN_ID}`;
    const pfDoc = await payload.create({
      collection: "portfolio-projects",
      user: ownerDoc as unknown as PayloadRequest["user"],
      data: {
        title: `Portfolio Del ${RUN_ID}`,
        slug: pfSlug,
        clientName: `Client ${RUN_ID}`,
        growthTrack: "india",
        countryMarket: "India",
        servicesDelivered: ["SEO"],
        shortDescription: "Published portfolio deletion test.",
        editorialStatus: "published",
        _status: "published",
      },
      overrideAccess: true,
    });
    const pfId = String(pfDoc.id);
    createdIds.portfolioProjects.push(pfId);

    await payload.delete({
      collection: "portfolio-projects",
      id: pfId,
      user: ownerDoc as unknown as PayloadRequest["user"],
      overrideAccess: true,
    });

    const pfLogs = await payload.find({
      collection: "audit-logs",
      where: {
        recordId: { equals: pfId },
        resource: { equals: "portfolio-projects" },
      },
      limit: 20,
      overrideAccess: true,
    });
    const pfWebhookDeleteAudit = pfLogs.docs.find(
      (d) =>
        d.action === "PUBLISH_WEBHOOK_DISABLED" &&
        (d as unknown as { metadata?: { triggerAction?: string } }).metadata?.triggerAction ===
          "delete"
    );
    assert.ok(
      pfWebhookDeleteAudit,
      "Deleting a published portfolio project must log webhook delete audit entry"
    );
    assert.equal(
      (pfWebhookDeleteAudit as unknown as { metadata?: { eventType?: string } }).metadata
        ?.eventType,
      "portfolio_publish"
    );
  });

  test("4. Deduplicates concurrent dispatches, retries transient errors, and retries failed AuditLogs safely", async () => {
    assert.ok(ownerDoc);
    clearDispatchDedupeCacheForTests();
    const req = createSyntheticReq(payload, ownerDoc);

    // 4a. Transient 503 followed by 204 succeeds within bounded retries
    let attempts = 0;
    const retryRes = await dispatchGitHubPublishEvent({
      resource: "pages",
      recordId: `retry-${RUN_ID}`,
      slug: `retry-${RUN_ID}`,
      action: "update",
      retryDelayMs: 1,
      maxAttempts: 3,
      dedupeWindowMs: 0,
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: true,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "ghp_superSecretTokenShouldNeverBeLogged123",
      },
      fetchFn: async () => {
        attempts += 1;
        return attempts === 1
          ? new Response("Service Unavailable", { status: 503 })
          : new Response(null, { status: 204 });
      },
    });
    assert.equal(retryRes.dispatched, true);
    assert.equal(attempts, 2);

    // 4b. Concurrent identical dispatches coalesce into a single HTTP request
    clearDispatchDedupeCacheForTests();
    let concurrentCalls = 0;
    const [c1, c2] = await Promise.all([
      dispatchGitHubPublishEvent({
        resource: "portfolio-projects",
        recordId: `coalesce-${RUN_ID}`,
        slug: `coalesce-${RUN_ID}`,
        action: "update",
        env: {
          GITHUB_DEPLOY_DISPATCH_ENABLED: true,
          GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
          GITHUB_DEPLOY_PAT: "ghp_superSecretTokenShouldNeverBeLogged123",
        },
        fetchFn: async () => {
          concurrentCalls += 1;
          await new Promise((r) => setTimeout(r, 15));
          return new Response(null, { status: 204 });
        },
      }),
      dispatchGitHubPublishEvent({
        resource: "portfolio-projects",
        recordId: `coalesce-${RUN_ID}`,
        slug: `coalesce-${RUN_ID}`,
        action: "update",
        env: {
          GITHUB_DEPLOY_DISPATCH_ENABLED: true,
          GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
          GITHUB_DEPLOY_PAT: "ghp_superSecretTokenShouldNeverBeLogged123",
        },
        fetchFn: async () => {
          concurrentCalls += 1;
          return new Response(null, { status: 204 });
        },
      }),
    ]);
    assert.equal(c1.dispatched, true);
    assert.equal(c2.dispatched, true);
    assert.equal(concurrentCalls, 1);

    // 4c. Retry a failed audit log row cleanly
    const failedAuditResult = await executePublishDispatchWithAudit({
      req,
      resource: "services",
      recordId: `failed-retry-target-${RUN_ID}`,
      slug: `failed-retry-target-${RUN_ID}`,
      action: "publish",
      maxAttempts: 1,
      dedupeWindowMs: 0,
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: true,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "ghp_superSecretTokenShouldNeverBeLogged123",
      },
      fetchFn: async () => new Response("Bad Request", { status: 400 }),
    });
    assert.equal(failedAuditResult.reason, "failed");

    const failedLogs = await payload.find({
      collection: "audit-logs",
      where: {
        and: [
          { recordId: { equals: `failed-retry-target-${RUN_ID}` } },
          { action: { equals: "PUBLISH_WEBHOOK_FAILED" } },
        ],
      },
      limit: 1,
      overrideAccess: true,
    });
    assert.equal(failedLogs.docs.length, 1);

    const recovered = await retryFailedPublishDispatch({
      req,
      auditLogId: String(failedLogs.docs[0].id),
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: true,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "ghp_superSecretTokenShouldNeverBeLogged123",
      },
      fetchFn: async () => new Response(null, { status: 204 }),
    });
    assert.equal(recovered.dispatched, true);
    assert.equal(recovered.reason, "dispatched");
  });

  test("5. Draft-version save over a published page does NOT dispatch unpublish, while real unpublish DOES", async () => {
    assert.ok(ownerDoc);
    const liveSlug = `phase5-draft-over-live-${RUN_ID}`;
    const page = await payload.create({
      collection: "pages",
      user: ownerDoc as unknown as PayloadRequest["user"],
      data: {
        title: `Live Page ${RUN_ID}`,
        slug: liveSlug,
        pageTemplate: "standard",
        editorialStatus: "published",
        _status: "published",
        seo: {
          seoTitle: "Live Page",
          metaDescription: "Published baseline page for draft revision isolation test.",
        },
      },
      overrideAccess: true,
    });
    const pageId = String(page.id);
    createdIds.pages.push(pageId);

    // Save a draft revision without changing live published status
    await payload.update({
      collection: "pages",
      id: pageId,
      user: ownerDoc as unknown as PayloadRequest["user"],
      draft: true,
      data: {
        title: `Draft Revision ${RUN_ID}`,
      },
      overrideAccess: true,
    });

    const afterDraftLogs = await payload.find({
      collection: "audit-logs",
      where: {
        and: [
          { recordId: { equals: pageId } },
          { resource: { equals: "pages" } },
        ],
      },
      limit: 20,
      overrideAccess: true,
    });
    const unpublishAfterDraft = afterDraftLogs.docs.find(
      (d) =>
        String(d.action).startsWith("PUBLISH_WEBHOOK_") &&
        (d as unknown as { metadata?: { triggerAction?: string } }).metadata?.triggerAction ===
          "unpublish"
    );
    assert.equal(
      Boolean(unpublishAfterDraft),
      false,
      "Saving a draft revision on a live page must not trigger an unpublish webhook"
    );

    // Explicitly unpublish live row -> MUST emit unpublish webhook
    await payload.update({
      collection: "pages",
      id: pageId,
      user: ownerDoc as unknown as PayloadRequest["user"],
      data: {
        editorialStatus: "draft",
        _status: "draft",
      },
      overrideAccess: true,
    });

    const afterUnpublishLogs = await payload.find({
      collection: "audit-logs",
      where: {
        and: [
          { recordId: { equals: pageId } },
          { resource: { equals: "pages" } },
        ],
      },
      limit: 20,
      overrideAccess: true,
    });
    const unpublishAudit = afterUnpublishLogs.docs.find(
      (d) =>
        String(d.action).startsWith("PUBLISH_WEBHOOK_") &&
        (d as unknown as { metadata?: { triggerAction?: string } }).metadata?.triggerAction ===
          "unpublish"
    );
    assert.ok(unpublishAudit, "Explicit unpublish must record webhook unpublish audit entry");
  });

  test("6. BlogCategories change and delete hooks dispatch cms_publish webhook audit entries", async () => {
    assert.ok(ownerDoc);
    const cat = await payload.create({
      collection: "blog-categories",
      user: ownerDoc as unknown as PayloadRequest["user"],
      data: {
        name: `Category ${RUN_ID}`,
        slug: `cat-${RUN_ID}`,
      },
      overrideAccess: true,
    });
    const catId = String(cat.id);
    createdIds.blogCategories.push(catId);

    await payload.delete({
      collection: "blog-categories",
      id: catId,
      user: ownerDoc as unknown as PayloadRequest["user"],
      overrideAccess: true,
    });

    const catLogs = await payload.find({
      collection: "audit-logs",
      where: {
        and: [
          { recordId: { equals: catId } },
          { resource: { equals: "blog-categories" } },
        ],
      },
      limit: 10,
      overrideAccess: true,
    });
    const publishDeleteLog = catLogs.docs.find(
      (d) =>
        String(d.action).startsWith("PUBLISH_WEBHOOK_") &&
        (d as unknown as { metadata?: { eventType?: string; triggerAction?: string } }).metadata
          ?.eventType === "cms_publish" &&
        (d as unknown as { metadata?: { triggerAction?: string } }).metadata?.triggerAction ===
          "delete"
    );
    assert.ok(publishDeleteLog, "BlogCategory delete must dispatch cms_publish audit log");
  });
});
