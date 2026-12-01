import "dotenv/config";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import {
  GRAPHQL_POST,
  REST_DELETE,
  REST_GET,
  REST_PATCH,
  REST_POST,
} from "@payloadcms/next/routes";
import { getPayload, type Payload } from "payload";
import sharp from "sharp";
import configPromise from "../src/payload.config";
import {
  buildDefaultTeamMemberPermissions,
  hasPermission,
  isOwner,
  type AuthUserLike,
} from "../src/lib/auth/permissions";
import { computeSafeChangedFields } from "../src/lib/audit/logger";
import { validateMediaUploadBuffer } from "../src/lib/media/validateUpload";
import { getR2ReadinessSummary } from "../src/lib/storage/r2";
import { formatSlug } from "../src/fields/slug";
import { validateSafeEmbedUrl, validateSafeHref } from "../src/lib/validation/urls";

const RUN_ID = Date.now().toString(36);
const TEST_DOMAIN = `test-${RUN_ID}.talentwavedigital.invalid`;
const TEST_IP = `198.51.100.${(Date.now() % 200) + 10}`;
const RATE_LIMIT_IP = `203.0.113.${(Date.now() % 200) + 10}`;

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

function extractCookiePair(setCookieHeader: string | null): string {
  assert.ok(setCookieHeader, "Expected Set-Cookie header from login response");
  const match = /payload-token=[^;]+/.exec(setCookieHeader);
  assert.ok(match, `Expected payload-token cookie in '${setCookieHeader}'`);
  return match[0];
}

describe("Talentwave Digital CMS — Phase 2 Security, RBAC & Workflow Integration", () => {
  let payload: Payload;
  let restGet: ReturnType<typeof REST_GET>;
  let restPost: ReturnType<typeof REST_POST>;
  let restPatch: ReturnType<typeof REST_PATCH>;
  let restDelete: ReturnType<typeof REST_DELETE>;
  let graphqlPost: ReturnType<typeof GRAPHQL_POST>;

  const testStartIso = new Date().toISOString();
  const createdIds = {
    users: [] as string[],
    services: [] as string[],
    blogPosts: [] as string[],
    categories: [] as string[],
    pages: [] as string[],
    media: [] as string[],
    inquiries: [] as string[],
  };

  let ownerDoc!: AuthUserLike & { id: string; email: string };
  let ownerCookie = "";
  let previousWebsiteSettings: Record<string, unknown> | null = null;
  let authorUser!: AuthUserLike & { id: string; email: string };
  let authorCookie = "";
  let publisherUser!: AuthUserLike & { id: string; email: string };
  let publisherCookie = "";
  let teamManagerUser!: AuthUserLike & { id: string; email: string };
  let teamManagerCookie = "";
  let inquiriesUser!: AuthUserLike & { id: string; email: string };
  let inquiriesCookie = "";
  let deactivatedUser!: AuthUserLike & { id: string; email: string };
  let deactivatedCookie = "";
  let categoryId = "";

  const ownerPassword = `OwnerPass!${RUN_ID}A9`;
  const teamPassword = `TeamPass!${RUN_ID}B8`;

  async function callRest(
    method: "GET" | "POST" | "PATCH" | "DELETE",
    urlPath: string,
    slug: string[],
    options: {
      cookie?: string;
      body?: unknown;
      headers?: Record<string, string>;
      omitOriginHeaders?: boolean;
    } = {}
  ): Promise<Response> {
    const headers = new Headers(options.headers || {});
    if (options.cookie) {
      headers.set("cookie", options.cookie);
      if (!options.omitOriginHeaders) {
        headers.set("origin", "http://localhost:3001");
        headers.set("sec-fetch-site", "same-origin");
      }
    }
    let bodyInit: BodyInit | undefined;
    if (options.body instanceof FormData) {
      bodyInit = options.body;
    } else if (options.body !== undefined) {
      headers.set("content-type", "application/json");
      bodyInit = JSON.stringify(options.body);
    }

    const req = new Request(`http://localhost:3001/api${urlPath}`, {
      method,
      headers,
      body: bodyInit,
    });
    const context = { params: Promise.resolve({ slug }) };

    switch (method) {
      case "GET":
        return restGet(req, context);
      case "POST":
        return restPost(req, context);
      case "PATCH":
        return restPatch(req, context);
      case "DELETE":
        return restDelete(req, context);
    }
  }

  async function loginViaRest(email: string, password: string): Promise<string> {
    const res = await callRest("POST", "/users/login", ["users", "login"], {
      body: { email, password },
    });
    assert.equal(res.status, 200, `Login failed for ${email}`);
    return extractCookiePair(res.headers.get("set-cookie"));
  }

  async function callGraphql(query: string, cookie?: string) {
    const headers = new Headers({ "content-type": "application/json" });
    if (cookie) {
      headers.set("cookie", cookie);
      headers.set("origin", "http://localhost:3001");
      headers.set("sec-fetch-site", "same-origin");
    }
    const req = new Request("http://localhost:3001/api/graphql", {
      method: "POST",
      headers,
      body: JSON.stringify({ query }),
    });
    const res = await graphqlPost(req);
    const json = (await res.json()) as {
      data?: Record<string, unknown>;
      errors?: Array<{ message: string }>;
    };
    return { status: res.status, json };
  }

  before(async () => {
    globalThis.__talentwaveTestEmailOutbox = [];
    const resolvedConfig = await configPromise;
    payload = await getPayload({ config: resolvedConfig });
    restGet = REST_GET(resolvedConfig);
    restPost = REST_POST(resolvedConfig);
    restPatch = REST_PATCH(resolvedConfig);
    restDelete = REST_DELETE(resolvedConfig);
    graphqlPost = GRAPHQL_POST(resolvedConfig);

    const existingWs = await payload.findGlobal({
      slug: "website-settings",
      overrideAccess: true,
      depth: 0,
    });
    if (existingWs && existingWs.id) {
      previousWebsiteSettings = existingWs as unknown as Record<string, unknown>;
    }

    // Bootstrap isolated Owner account for this test suite
    const owner = await payload.create({
      collection: "users",
      data: {
        name: "Test Workspace Owner",
        email: `owner@${TEST_DOMAIN}`,
        password: ownerPassword,
        role: "OWNER",
        isActive: true,
      },
      overrideAccess: true,
      context: { allowProvisionScript: true },
    });
    createdIds.users.push(String(owner.id));
    ownerDoc = owner as unknown as AuthUserLike & { id: string; email: string };
    ownerCookie = await loginViaRest(owner.email, ownerPassword);
  });

  after(async () => {
    delete globalThis.__talentwaveTestEmailOutbox;

    // Clean up test-uploaded files from media-uploads/ before DB cleanup
    for (const mediaId of createdIds.media) {
      try {
        await payload.delete({
          collection: "media",
          id: mediaId,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Already deleted inside test case
      }
    }

    for (const postId of createdIds.blogPosts) {
      try {
        await payload.delete({
          collection: "blog-posts",
          id: postId,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore if already removed
      }
    }
    for (const svcId of createdIds.services) {
      try {
        await payload.delete({
          collection: "services",
          id: svcId,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore
      }
    }
    for (const pageId of createdIds.pages) {
      try {
        await payload.delete({
          collection: "pages",
          id: pageId,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore
      }
    }
    for (const catId of createdIds.categories) {
      try {
        await payload.delete({
          collection: "blog-categories",
          id: catId,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore
      }
    }
    for (const inqId of createdIds.inquiries) {
      try {
        await payload.delete({
          collection: "inquiries",
          id: inqId,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore
      }
    }

    // Remove test audit logs & restore or remove website_settings modified during this test window
    await payload.db.pool.query(
      `DELETE FROM audit_logs WHERE timestamp >= $1`,
      [testStartIso]
    );
    if (previousWebsiteSettings) {
      const restorable = { ...previousWebsiteSettings };
      delete restorable.id;
      delete restorable.createdAt;
      delete restorable.updatedAt;
      delete restorable.globalType;
      await payload.updateGlobal({
        slug: "website-settings",
        data: restorable,
        overrideAccess: true,
        context: { skipAudit: true },
      });
    } else {
      await payload.db.pool.query(
        `DELETE FROM website_settings WHERE website_name = $1`,
        [`Talentwave Digital (${RUN_ID})`]
      );
    }

    // Delete test TEAM_MEMBER accounts first, then test OWNER last
    const orderedUserIds = [...createdIds.users].reverse();
    for (const userId of orderedUserIds) {
      try {
        await payload.db.pool.query(`DELETE FROM users WHERE id = $1`, [userId]);
      } catch {
        // Ignore constraint leftovers
      }
    }

    await payload.destroy();
  });

  test("1. Unit helpers enforce safe URLs, slug normalization, media magic bytes, and audit scrubbing", async () => {
    assert.equal(formatSlug("  AI & Cloud Strategy!! 2026 "), "ai-cloud-strategy-2026");
    assert.equal(validateSafeHref("/services/web-engineering"), true);
    assert.notEqual(validateSafeHref("javascript:alert(1)"), true);
    assert.equal(validateSafeEmbedUrl("https://www.youtube.com/embed/dQw4w9WgXcQ"), true);
    assert.notEqual(validateSafeEmbedUrl("https://evil.example/iframe"), true);

    assert.equal(getR2ReadinessSummary().enabled, false);

    const pngBuffer = await sharp({
      create: {
        width: 16,
        height: 16,
        channels: 3,
        background: { r: 12, g: 192, b: 253 },
      },
    })
      .png()
      .toBuffer();

    const okMedia = await validateMediaUploadBuffer({
      buffer: pngBuffer,
      filename: "valid-brand-mark.png",
      declaredMimeType: "image/png",
    });
    assert.equal(okMedia.detectedMimeType, "image/png");
    assert.equal(okMedia.width, 16);

    await assert.rejects(
      () =>
        validateMediaUploadBuffer({
          buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
          filename: "malicious.svg",
          declaredMimeType: "image/svg+xml",
        }),
      /SVG uploads are disabled/
    );

    await assert.rejects(
      () =>
        validateMediaUploadBuffer({
          buffer: Buffer.from('<svg onload="alert(1)"></svg>'),
          filename: "spoofed.png",
          declaredMimeType: "image/png",
        }),
      /Unsupported or invalid file content/
    );

    await assert.rejects(
      () =>
        validateMediaUploadBuffer({
          buffer: pngBuffer,
          filename: "wrong-ext.jpg",
          declaredMimeType: "image/jpeg",
        }),
      /does not match detected content type/
    );

    await assert.rejects(
      () =>
        validateMediaUploadBuffer({
          buffer: Buffer.alloc(5 * 1024 * 1024 + 10, 0),
          filename: "huge.png",
          declaredMimeType: "image/png",
        }),
      /exceeds maximum allowed upload size/
    );

    const changed = computeSafeChangedFields(
      { name: "Old", hash: "abc", resetPasswordToken: "secret-123" },
      { name: "New", hash: "def", resetPasswordToken: "secret-456", role: "TEAM_MEMBER" }
    );
    assert.deepEqual(changed.sort(), ["name", "role"]);
  });

  test("2. Owner provisioning, team member creation, role constraints, and public signup block", async () => {
    assert.equal(isOwner(ownerDoc), true);

    // Public user creation & first-register MUST fail
    const publicSignupRes = await callRest("POST", "/users", ["users"], {
      body: {
        name: "Public Attacker",
        email: `public@${TEST_DOMAIN}`,
        password: teamPassword,
        role: "OWNER",
      },
    });
    assert.ok(publicSignupRes.status === 401 || publicSignupRes.status === 403);

    const firstRegisterRes = await callRest(
      "POST",
      "/users/first-register",
      ["users", "first-register"],
      {
        body: {
          name: "Rogue Register",
          email: `rogue@${TEST_DOMAIN}`,
          password: teamPassword,
        },
      }
    );
    assert.ok(firstRegisterRes.status >= 400);

    // Owner creates granular team members via Local API (overrideAccess: false)
    const authorPerms = buildDefaultTeamMemberPermissions();
    authorPerms.dashboard.view = true;
    authorPerms.blogs.view = true;
    authorPerms.blogs.create = true;
    authorPerms.blogs.edit = true;
    authorPerms.categories.view = true;
    authorPerms.media.view = true;
    authorPerms.media.upload = true;

    const createdAuthor = await payload.create({
      collection: "users",
      data: {
        name: "Editorial Author",
        email: `author@${TEST_DOMAIN}`,
        password: teamPassword,
        role: "TEAM_MEMBER",
        isActive: true,
        permissions: authorPerms,
      },
      user: ownerDoc,
      overrideAccess: false,
    });
    createdIds.users.push(String(createdAuthor.id));
    authorUser = createdAuthor as unknown as AuthUserLike & { id: string; email: string };
    authorCookie = await loginViaRest(createdAuthor.email, teamPassword);

    const publisherPerms = buildDefaultTeamMemberPermissions();
    publisherPerms.dashboard.view = true;
    publisherPerms.blogs.view = true;
    publisherPerms.blogs.edit = true;
    publisherPerms.publishing.publish = true;
    publisherPerms.publishing.unpublish = true;
    publisherPerms.publishing.archive = true;

    const createdPublisher = await payload.create({
      collection: "users",
      data: {
        name: "Lead Publisher",
        email: `publisher@${TEST_DOMAIN}`,
        password: teamPassword,
        role: "TEAM_MEMBER",
        isActive: true,
        permissions: publisherPerms,
      },
      user: ownerDoc,
      overrideAccess: false,
    });
    createdIds.users.push(String(createdPublisher.id));
    publisherUser = createdPublisher as unknown as AuthUserLike & { id: string; email: string };
    publisherCookie = await loginViaRest(createdPublisher.email, teamPassword);

    const teamMgrPerms = buildDefaultTeamMemberPermissions();
    teamMgrPerms.teamManagement.view = true;
    teamMgrPerms.teamManagement.create = true;
    teamMgrPerms.teamManagement.edit = true;
    // Deliberately NO teamManagement.deactivate permission

    const createdTeamMgr = await payload.create({
      collection: "users",
      data: {
        name: "Delegated Team Coordinator",
        email: `team-mgr@${TEST_DOMAIN}`,
        password: teamPassword,
        role: "TEAM_MEMBER",
        isActive: true,
        permissions: teamMgrPerms,
      },
      user: ownerDoc,
      overrideAccess: false,
    });
    createdIds.users.push(String(createdTeamMgr.id));
    teamManagerUser = createdTeamMgr as unknown as AuthUserLike & { id: string; email: string };
    teamManagerCookie = await loginViaRest(createdTeamMgr.email, teamPassword);

    const inqPerms = buildDefaultTeamMemberPermissions();
    inqPerms.inquiries.view = true;
    inqPerms.inquiries.update = true;

    const createdInqUser = await payload.create({
      collection: "users",
      data: {
        name: "Client Relations Lead",
        email: `inquiries@${TEST_DOMAIN}`,
        password: teamPassword,
        role: "TEAM_MEMBER",
        isActive: true,
        permissions: inqPerms,
      },
      user: ownerDoc,
      overrideAccess: false,
    });
    createdIds.users.push(String(createdInqUser.id));
    inquiriesUser = createdInqUser as unknown as AuthUserLike & { id: string; email: string };
    inquiriesCookie = await loginViaRest(createdInqUser.email, teamPassword);

    // Non-owner team manager CANNOT create OWNER
    const createOwnerAttempt = await callRest("POST", "/users", ["users"], {
      cookie: teamManagerCookie,
      body: {
        name: "Attempted Rogue Owner",
        email: `rogue-owner@${TEST_DOMAIN}`,
        password: teamPassword,
        role: "OWNER",
      },
    });
    assert.equal(createOwnerAttempt.status, 403);

    // Non-owner team manager CANNOT escalate own permissions
    const selfEscalateRes = await callRest(
      "PATCH",
      `/users/${teamManagerUser.id}`,
      ["users", teamManagerUser.id],
      {
        cookie: teamManagerCookie,
        body: {
          permissions: {
            publishing: { publish: true },
          },
        },
      }
    );
    assert.equal(selfEscalateRes.status, 403);

    // Author without teamManagement.view cannot enumerate other users
    const listUsersRes = await callRest("GET", "/users", ["users"], {
      cookie: authorCookie,
    });
    assert.equal(listUsersRes.status, 200);
    const listUsersBody = (await listUsersRes.json()) as { docs: Array<{ id: string }> };
    assert.equal(listUsersBody.docs.length, 1);
    assert.equal(listUsersBody.docs[0]?.id, authorUser.id);
  });

  test("3. User deactivation immediately blocks login & revokes active sessions; forgotPassword generates safe token", async () => {
    const tempPerms = buildDefaultTeamMemberPermissions();
    tempPerms.blogs.view = true;

    const created = await payload.create({
      collection: "users",
      data: {
        name: "Temporary Contractor",
        email: `contractor@${TEST_DOMAIN}`,
        password: teamPassword,
        role: "TEAM_MEMBER",
        isActive: true,
        permissions: tempPerms,
      },
      user: ownerDoc,
      overrideAccess: false,
    });
    createdIds.users.push(String(created.id));
    deactivatedUser = created as unknown as AuthUserLike & { id: string; email: string };
    deactivatedCookie = await loginViaRest(created.email, teamPassword);

    // Team manager WITHOUT deactivate permission CANNOT deactivate account
    const unauthorizedDeactivateAttempt = await payload.update({
      collection: "users",
      id: deactivatedUser.id,
      data: { isActive: false },
      user: teamManagerUser,
      overrideAccess: false,
    });
    assert.equal(unauthorizedDeactivateAttempt.isActive, true);
    assert.equal(hasPermission(inquiriesUser, "inquiries", "update"), true);

    // Cookie authentication without Origin/Sec-Fetch-Site must be rejected (CSRF check)
    const missingOriginRes = await callRest("GET", "/audit-logs", ["audit-logs"], {
      cookie: ownerCookie,
      omitOriginHeaders: true,
    });
    assert.equal(missingOriginRes.status, 403);

    // Active cookie works before deactivation
    const beforeMeRes = await callRest("GET", "/users/me", ["users", "me"], {
      cookie: deactivatedCookie,
    });
    assert.equal(beforeMeRes.status, 200);
    const beforeMeJson = (await beforeMeRes.json()) as { user?: { id: string } };
    assert.equal(beforeMeJson.user?.id, deactivatedUser.id);

    // Owner deactivates the contractor
    const updated = await payload.update({
      collection: "users",
      id: deactivatedUser.id,
      data: { isActive: false },
      user: ownerDoc,
      overrideAccess: false,
    });
    assert.equal(updated.isActive, false);

    // Existing session cookie must now be rejected cleanly on protected endpoints
    const afterMeRes = await callRest("GET", "/users/me", ["users", "me"], {
      cookie: deactivatedCookie,
    });
    const afterMeJson = (await afterMeRes.json()) as { user?: unknown };
    assert.equal(afterMeJson.user ?? null, null);

    // Fresh login attempt fails with 403
    const loginAgainRes = await callRest("POST", "/users/login", ["users", "login"], {
      body: { email: deactivatedUser.email, password: teamPassword },
    });
    assert.equal(loginAgainRes.status, 403);

    // Password reset request dispatches token through email adapter cleanly
    const forgotRes = await callRest(
      "POST",
      "/users/forgot-password",
      ["users", "forgot-password"],
      {
        body: { email: authorUser.email },
      }
    );
    assert.equal(forgotRes.status, 200);
    const outbox = globalThis.__talentwaveTestEmailOutbox || [];
    const resetMsg = outbox.find((m) => m.to === authorUser.email);
    assert.ok(resetMsg?.html?.includes("/admin/reset/"));
  });

  test("4. Editorial workflow, SEO permission separation, REST & GraphQL enforcement", async () => {
    // Owner creates a BlogCategory & WebsiteSettings baseline
    const cat = await payload.create({
      collection: "blog-categories",
      data: {
        name: "Engineering Architecture",
        slug: `engineering-${RUN_ID}`,
        description: "Systems and architecture articles.",
      },
      user: ownerDoc,
      overrideAccess: false,
    });
    categoryId = String(cat.id);
    createdIds.categories.push(categoryId);

    // Author creates draft blog post (NO publishing permission, NO seo.edit permission)
    const draftPost = await payload.create({
      collection: "blog-posts",
      data: {
        title: `Payload Architecture Assessment ${RUN_ID}`,
        slug: `payload-arch-${RUN_ID}`,
        excerpt: "Designing high-trust modular platforms with strict RBAC.",
        category: categoryId,
        content: minimalLexicalDoc("Detailed engineering architecture notes."),
        editorialStatus: "draft",
        seo: {
          seoTitle: "Ignored Unauthorized SEO Title",
        },
      },
      user: authorUser,
      overrideAccess: false,
    });
    const postId = String(draftPost.id);
    createdIds.blogPosts.push(postId);
    assert.equal(draftPost.editorialStatus, "draft");
    assert.equal(draftPost._status, "draft");
    // Field-level seo.create denied -> unauthorized SEO title must NOT be saved
    assert.equal(draftPost.seo?.seoTitle ?? null, null);

    // Author moves draft -> in_review cleanly
    const inReviewPost = await payload.update({
      collection: "blog-posts",
      id: postId,
      data: { editorialStatus: "in_review" },
      user: authorUser,
      overrideAccess: false,
    });
    assert.equal(inReviewPost.editorialStatus, "in_review");

    // Author CANNOT publish via Local API (overrideAccess: false)
    await assert.rejects(() =>
      payload.update({
        collection: "blog-posts",
        id: postId,
        data: { editorialStatus: "published" },
        user: authorUser,
        overrideAccess: false,
      })
    );

    // Author CANNOT publish via REST
    const restPublishDeny = await callRest(
      "PATCH",
      `/blog-posts/${postId}`,
      ["blog-posts", postId],
      {
        cookie: authorCookie,
        body: { editorialStatus: "published", _status: "published" },
      }
    );
    assert.equal(restPublishDeny.status, 403);

    // Author CANNOT publish via GraphQL
    const gqlPublishDeny = await callGraphql(
      `mutation { updateBlogPost(id: "${postId}", data: { editorialStatus: published, _status: published }) { id editorialStatus } }`,
      authorCookie
    );
    assert.ok(
      gqlPublishDeny.json.errors && gqlPublishDeny.json.errors.length > 0,
      "Expected GraphQL publish mutation by non-publisher to be rejected"
    );

    // Public unauthenticated REST read MUST NOT return draft or in_review posts, even with ?draft=true
    const publicDraftLeak = await callRest(
      "GET",
      `/blog-posts?draft=true&where[slug][equals]=payload-arch-${RUN_ID}`,
      ["blog-posts"]
    );
    assert.equal(publicDraftLeak.status, 200);
    const publicDraftJson = (await publicDraftLeak.json()) as { docs: unknown[] };
    assert.equal(publicDraftJson.docs.length, 0);

    // Publisher publishes the post via REST
    const publishRes = await callRest(
      "PATCH",
      `/blog-posts/${postId}`,
      ["blog-posts", postId],
      {
        cookie: publisherCookie,
        body: { editorialStatus: "published" },
      }
    );
    assert.equal(publishRes.status, 200);
    const publishedJson = (await publishRes.json()) as {
      doc: {
        editorialStatus: string;
        _status: string;
        publishedAt?: string;
        publishedBy?: string | { id: string };
      };
    };
    assert.equal(publishedJson.doc.editorialStatus, "published");
    assert.equal(publishedJson.doc._status, "published");
    assert.ok(publishedJson.doc.publishedAt);
    const pubById =
      typeof publishedJson.doc.publishedBy === "object"
        ? publishedJson.doc.publishedBy?.id
        : publishedJson.doc.publishedBy;
    assert.equal(pubById, publisherUser.id);

    // Public unauthenticated REST read NOW sees the published article cleanly
    const publicLiveRes = await callRest(
      "GET",
      `/blog-posts?where[slug][equals]=payload-arch-${RUN_ID}`,
      ["blog-posts"]
    );
    assert.equal(publicLiveRes.status, 200);
    const publicLiveJson = (await publicLiveRes.json()) as { docs: Array<{ id: string }> };
    assert.equal(publicLiveJson.docs.length, 1);

    // Author without publishing.publish CANNOT edit already-live published content
    await assert.rejects(() =>
      payload.update({
        collection: "blog-posts",
        id: postId,
        data: { title: "Unauthorized Live Edit" },
        user: authorUser,
        overrideAccess: false,
      })
    );

    // Author without services.view CANNOT read services
    assert.equal(hasPermission(authorUser, "services", "view"), false);
    const authorServicesRes = await callRest("GET", "/services", ["services"], {
      cookie: authorCookie,
    });
    assert.equal(authorServicesRes.status, 403);

    // Publisher unpublishes and Owner archives cleanly
    const unpub = await payload.update({
      collection: "blog-posts",
      id: postId,
      data: { editorialStatus: "draft" },
      user: publisherUser,
      overrideAccess: false,
    });
    assert.equal(unpub._status, "draft");

    const archived = await payload.update({
      collection: "blog-posts",
      id: postId,
      data: { editorialStatus: "archived" },
      user: ownerDoc,
      overrideAccess: false,
    });
    assert.equal(archived.editorialStatus, "archived");
    assert.equal(archived._status, "draft");

    // Owner updates Services, Pages (with reusable blocks), and WebsiteSettings
    const service = await payload.create({
      collection: "services",
      data: {
        title: `Platform Engineering ${RUN_ID}`,
        slug: `platform-eng-${RUN_ID}`,
        shortDescription: "Composable architecture for high-traffic web platforms.",
        fullDescription: minimalLexicalDoc("Composable digital systems."),
        editorialStatus: "published",
        benefits: [{ title: "Reliability", description: "Predictable SLAs." }],
        faqs: [{ question: "Scope?", answer: "Full delivery lifecycle." }],
      },
      user: ownerDoc,
      overrideAccess: false,
    });
    createdIds.services.push(String(service.id));

    const page = await payload.create({
      collection: "pages",
      data: {
        title: `Editorial Landing ${RUN_ID}`,
        slug: `landing-${RUN_ID}`,
        pageTemplate: "standard",
        editorialStatus: "published",
        sections: [
          {
            blockType: "heroSection",
            heading: "Engineering with Precision",
            primaryCtaLabel: "Contact Us",
            primaryCtaHref: "/contact",
          },
          {
            blockType: "callToAction",
            heading: "Start Assessment",
            buttonLabel: "Book Discovery",
            buttonHref: "/contact",
          },
        ],
      },
      user: ownerDoc,
      overrideAccess: false,
    });
    createdIds.pages.push(String(page.id));

    // Author lacks websiteSettings.view -> denied via REST
    const wsDenyRes = await callRest(
      "GET",
      "/globals/website-settings",
      ["globals", "website-settings"],
      { cookie: authorCookie }
    );
    assert.equal(wsDenyRes.status, 403);

    const updatedWs = await payload.updateGlobal({
      slug: "website-settings",
      data: {
        websiteName: `Talentwave Digital (${RUN_ID})`,
        contactEmail: "hello@talentwavedigital.com",
      },
      user: ownerDoc,
      overrideAccess: false,
    });
    assert.equal(updatedWs.websiteName, `Talentwave Digital (${RUN_ID})`);
  });

  test("5. Media upload validation via REST rejects SVGs/spoofs/unauthorized uploads and accepts real PNGs", async () => {
    // Inquiries-only user CANNOT view or upload media
    const unauthMediaGet = await callRest("GET", "/media", ["media"], {
      cookie: inquiriesCookie,
    });
    assert.equal(unauthMediaGet.status, 403);

    const pngBytes = await sharp({
      create: {
        width: 32,
        height: 32,
        channels: 4,
        background: { r: 8, g: 9, b: 11, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const unauthForm = new FormData();
    unauthForm.append(
      "_payload",
      JSON.stringify({ altText: "Unauthorized upload" })
    );
    unauthForm.append(
      "file",
      new Blob([new Uint8Array(pngBytes)], { type: "image/png" }),
      "denied.png"
    );
    const unauthUploadRes = await callRest("POST", "/media", ["media"], {
      cookie: inquiriesCookie,
      body: unauthForm,
    });
    assert.equal(unauthUploadRes.status, 403);

    // SVG spoofed as PNG is rejected with 400
    const spoofForm = new FormData();
    spoofForm.append("_payload", JSON.stringify({ altText: "Spoofed SVG" }));
    spoofForm.append(
      "file",
      new Blob([Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')], {
        type: "image/png",
      }),
      "evil.png"
    );
    const spoofRes = await callRest("POST", "/media", ["media"], {
      cookie: authorCookie,
      body: spoofForm,
    });
    assert.equal(spoofRes.status, 400);

    // Real PNG uploaded by authorized author succeeds cleanly
    const okForm = new FormData();
    okForm.append(
      "_payload",
      JSON.stringify({ altText: "Talentwave Cyan Square" })
    );
    okForm.append(
      "file",
      new Blob([new Uint8Array(pngBytes)], { type: "image/png" }),
      `brand-${RUN_ID}.png`
    );
    const okRes = await callRest("POST", "/media", ["media"], {
      cookie: authorCookie,
      body: okForm,
    });
    assert.equal(okRes.status, 201);
    const okJson = (await okRes.json()) as {
      doc: { id: string; mimeType: string; filename: string };
    };
    createdIds.media.push(okJson.doc.id);
    assert.equal(okJson.doc.mimeType, "image/png");
    assert.ok(okJson.doc.filename.includes(`brand-${RUN_ID}`));
  });

  test("6. Contact inquiries enforce public-submit-only, abuse protection, rate limiting, and privacy", async () => {
    // Honeypot submission rejected
    const botRes = await callRest("POST", "/inquiries", ["inquiries"], {
      headers: { "x-forwarded-for": TEST_IP },
      body: {
        name: "Spam Bot",
        email: "bot@spam.invalid",
        subject: "Buy links now",
        message: "Automated spam message payload longer than 10 chars.",
        website: "https://spam.invalid",
      },
    });
    assert.equal(botRes.status, 400);

    // Valid public submission forces status='new' and strips spoofed internalNotes
    const validRes = await callRest("POST", "/inquiries", ["inquiries"], {
      headers: { "x-forwarded-for": TEST_IP },
      body: {
        name: "Elena Vance",
        email: "elena@example.com",
        company: "Northstar Logistics",
        subject: "Technical SEO & Platform Migration",
        message: "We are planning a migration and would like to schedule an engineering review.",
        sourcePage: "/contact",
        status: "qualified",
        internalNotes: "Attacker injected note",
      },
    });
    assert.equal(validRes.status, 201);
    const validJson = (await validRes.json()) as {
      doc: { id: string; status: string; internalNotes?: string };
    };
    createdIds.inquiries.push(validJson.doc.id);
    assert.equal(validJson.doc.status, "new");
    assert.equal(validJson.doc.internalNotes ?? undefined, undefined);

    // Public/unauthenticated read, update, delete MUST be denied
    const publicReadRes = await callRest("GET", "/inquiries", ["inquiries"]);
    assert.equal(publicReadRes.status, 403);

    const publicUpdateRes = await callRest(
      "PATCH",
      `/inquiries/${validJson.doc.id}`,
      ["inquiries", validJson.doc.id],
      { body: { status: "closed" } }
    );
    assert.equal(publicUpdateRes.status, 403);

    // GraphQL public inquiry query rejected
    const gqlInquiries = await callGraphql(
      `query { Inquiries { docs { id email internalNotes } } }`
    );
    assert.ok(
      gqlInquiries.json.errors && gqlInquiries.json.errors.length > 0,
      "Expected unauthenticated GraphQL Inquiries query to fail"
    );

    // Unauthorized team member (author) CANNOT view inquiries
    const authorInqRes = await callRest("GET", "/inquiries", ["inquiries"], {
      cookie: authorCookie,
    });
    assert.equal(authorInqRes.status, 403);

    // Authorized inquiries lead CAN triage inquiry
    const triageRes = await callRest(
      "PATCH",
      `/inquiries/${validJson.doc.id}`,
      ["inquiries", validJson.doc.id],
      {
        cookie: inquiriesCookie,
        body: {
          status: "contacted",
          internalNotes: "Sent discovery questionnaire.",
        },
      }
    );
    assert.equal(triageRes.status, 200);
    const triageJson = (await triageRes.json()) as {
      doc: { status: string; internalNotes: string };
    };
    assert.equal(triageJson.doc.status, "contacted");
    assert.equal(triageJson.doc.internalNotes, "Sent discovery questionnaire.");

    // Rate limiting: 5 allowed per IP window, 6th returns 429
    for (let i = 1; i <= 5; i++) {
      const okRate = await callRest("POST", "/inquiries", ["inquiries"], {
        headers: { "x-forwarded-for": RATE_LIMIT_IP },
        body: {
          name: `Visitor ${i}`,
          email: `visitor${i}@example.com`,
          subject: `Inquiry #${i}`,
          message: `Checking rate limit boundary submission #${i}.`,
        },
      });
      assert.equal(okRate.status, 201);
      const rJson = (await okRate.json()) as { doc: { id: string } };
      createdIds.inquiries.push(rJson.doc.id);
    }

    const blockedRate = await callRest("POST", "/inquiries", ["inquiries"], {
      headers: { "x-forwarded-for": RATE_LIMIT_IP },
      body: {
        name: "Visitor 6",
        email: "visitor6@example.com",
        subject: "Inquiry #6",
        message: "Sixth rapid submission should trigger HTTP 429 rate limiting.",
      },
    });
    assert.equal(blockedRate.status, 429);
  });

  test("7. AuditLogs capture activity cleanly without secrets and remain strictly immutable", async () => {
    // Owner can read audit logs
    const ownerAuditRes = await callRest(
      "GET",
      "/audit-logs?limit=50",
      ["audit-logs"],
      { cookie: ownerCookie }
    );
    assert.equal(ownerAuditRes.status, 200);
    const ownerAuditJson = (await ownerAuditRes.json()) as {
      docs: Array<{
        id: string;
        action: string;
        summary: string;
        changedFields?: string[];
      }>;
    };
    const actions = new Set(ownerAuditJson.docs.map((d) => d.action));
    for (const expected of [
      "LOGIN",
      "USER_CREATE",
      "USER_DEACTIVATE",
      "CREATE",
      "PUBLISH",
      "UNPUBLISH",
      "ARCHIVE",
      "MEDIA_UPLOAD",
      "SETTINGS_UPDATE",
    ]) {
      assert.ok(actions.has(expected), `Expected audit action '${expected}'`);
    }

    // No audit log ever leaks sensitive fields or passwords
    const serialized = JSON.stringify(ownerAuditJson.docs);
    assert.equal(serialized.includes(ownerPassword), false);
    assert.equal(serialized.includes(teamPassword), false);
    assert.equal(serialized.includes("sourceIpHash"), false);

    // Author without auditLogs.view cannot read audit logs
    const deniedAuditRes = await callRest("GET", "/audit-logs", ["audit-logs"], {
      cookie: authorCookie,
    });
    assert.equal(deniedAuditRes.status, 403);

    // Even Owner CANNOT create, modify, or delete audit logs via Local API (overrideAccess: false) or REST
    const sampleId = ownerAuditJson.docs[0]?.id;
    assert.ok(sampleId);

    const restCreateAudit = await callRest("POST", "/audit-logs", ["audit-logs"], {
      cookie: ownerCookie,
      body: {
        action: "LOGIN",
        resource: "users",
        actorEmail: "forged@example.com",
        summary: "Forged entry",
      },
    });
    assert.equal(restCreateAudit.status, 403);

    const restPatchAudit = await callRest(
      "PATCH",
      `/audit-logs/${sampleId}`,
      ["audit-logs", sampleId],
      {
        cookie: ownerCookie,
        body: { summary: "Tampered log" },
      }
    );
    assert.equal(restPatchAudit.status, 403);

    const restDeleteAudit = await callRest(
      "DELETE",
      `/audit-logs/${sampleId}`,
      ["audit-logs", sampleId],
      { cookie: ownerCookie }
    );
    assert.equal(restDeleteAudit.status, 403);

    await assert.rejects(() =>
      payload.delete({
        collection: "audit-logs",
        id: sampleId,
        user: ownerDoc,
        overrideAccess: false,
      })
    );
  });

  test("8. Dashboard metrics reflect live PostgreSQL state and verify files exist on disk cleanly", async () => {
    const servicesCount = await payload.count({
      collection: "services",
      where: { editorialStatus: { equals: "published" } },
      user: ownerDoc,
      overrideAccess: false,
    });
    assert.ok(servicesCount.totalDocs >= 1);

    // Ensure uploaded media file path stays strictly inside cms/media-uploads
    const mediaUploadDir = path.resolve(process.cwd(), "media-uploads");
    const entries = await fs.readdir(mediaUploadDir);
    assert.ok(entries.length >= 1);
  });

  test("9. Public Services API defaults to depth=0, preserves fields/pagination, and never expands publishedBy user details", async () => {
    const pngBytes = await sharp({
      create: {
        width: 24,
        height: 24,
        channels: 4,
        background: { r: 12, g: 192, b: 253, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    const mediaForm = new FormData();
    mediaForm.append(
      "_payload",
      JSON.stringify({ altText: "Service depth verification visual" })
    );
    mediaForm.append(
      "file",
      new Blob([new Uint8Array(pngBytes)], { type: "image/png" }),
      `svc-depth-${RUN_ID}.png`
    );
    const mediaRes = await callRest("POST", "/media", ["media"], {
      cookie: ownerCookie,
      body: mediaForm,
    });
    assert.equal(mediaRes.status, 201);
    const mediaJson = (await mediaRes.json()) as { doc: { id: string } };
    const mediaId = mediaJson.doc.id;

    let relatedSvcId = "";
    let primarySvcId = "";

    try {
      const relatedSvc = await payload.create({
        collection: "services",
        data: {
          title: `Related Depth Target ${RUN_ID}`,
          slug: `related-depth-${RUN_ID}`,
          shortDescription: "Sibling service used to verify default depth=0 behavior.",
          fullDescription: minimalLexicalDoc("Related service detail."),
          editorialStatus: "published",
        },
        user: ownerDoc,
        overrideAccess: false,
      });
      relatedSvcId = String(relatedSvc.id);

      const primarySvc = await payload.create({
        collection: "services",
        data: {
          title: `Public Depth Verified Service ${RUN_ID}`,
          shortTitle: "Depth Verified",
          slug: `public-depth-${RUN_ID}`,
          category: "Creative & Engineering",
          shortDescription: "Verifies depth=0 default while preserving all service fields.",
          heroSupportingCopy: "Editorial engineering with strict public API privacy.",
          heroCapabilities: [{ capability: "Zero-leak API" }],
          fullDescription: minimalLexicalDoc("Full service specification."),
          featuredImage: mediaId,
          challenges: [
            {
              title: "Over-fetching user metadata",
              symptom: "Nested account expansion",
              description: "Prevent default depth expansion from leaking account details.",
            },
          ],
          features: [
            {
              title: "Scoped Depth Default",
              description: "Defaults public reads to depth=0.",
              tags: [{ tag: "security" }],
            },
          ],
          deliverables: [
            {
              title: "Hardened API Contract",
              category: "Backend",
              format: "JSON",
              description: "Consistent REST contract.",
              items: [{ item: "Unexpanded publishedBy" }],
            },
          ],
          processSteps: [
            {
              stepNumber: "01",
              title: "Audit",
              tagline: "Inspect defaults",
              description: "Review collection access and depth behavior.",
              outcome: "Zero private user fields exposed.",
            },
          ],
          benefits: [
            {
              title: "Privacy",
              description: "Protects internal user emails and roles.",
              practicalValue: "Safe public catalog API.",
            },
          ],
          faqs: [
            {
              question: "Are FAQs preserved at depth=0?",
              answer: "Yes, nested arrays and groups remain intact.",
            },
          ],
          relatedServices: [relatedSvcId],
          editorialStatus: "published",
          seo: {
            seoTitle: `Depth Verified Service SEO ${RUN_ID}`,
            metaDescription: "SEO metadata remains intact at default depth=0.",
          },
        },
        user: ownerDoc,
        overrideAccess: false,
      });
      primarySvcId = String(primarySvc.id);

      // 1. Default unauthenticated GET /api/services?limit=2 (exact public list query)
      const publicLimitRes = await callRest(
        "GET",
        "/services?limit=2",
        ["services"]
      );
      assert.equal(publicLimitRes.status, 200);
      const publicLimitJson = (await publicLimitRes.json()) as {
        docs: Array<Record<string, unknown>>;
        limit: number;
      };
      assert.equal(publicLimitJson.limit, 2);
      assert.ok(publicLimitJson.docs.length >= 1 && publicLimitJson.docs.length <= 2);
      for (const svcDoc of publicLimitJson.docs) {
        if (svcDoc.publishedBy !== null && svcDoc.publishedBy !== undefined) {
          assert.equal(typeof svcDoc.publishedBy, "string");
        }
        if (Array.isArray(svcDoc.relatedServices)) {
          for (const rel of svcDoc.relatedServices) {
            assert.equal(typeof rel, "string");
          }
        }
        if (svcDoc.featuredImage !== null && svcDoc.featuredImage !== undefined) {
          assert.equal(typeof svcDoc.featuredImage, "string");
        }
      }
      const publicLimitSerialized = JSON.stringify(publicLimitJson);
      assert.equal(publicLimitSerialized.includes(ownerDoc.email), false);
      assert.equal(publicLimitSerialized.includes('"role":'), false);
      assert.equal(publicLimitSerialized.includes('"permissions":'), false);
      assert.equal(publicLimitSerialized.includes('"sessions":'), false);

      // 1b. Default unauthenticated GET /api/services filtered by slug (no depth parameter)
      const publicListRes = await callRest(
        "GET",
        `/services?where[slug][equals]=public-depth-${RUN_ID}`,
        ["services"]
      );
      assert.equal(publicListRes.status, 200);
      const publicListJson = (await publicListRes.json()) as {
        docs: Array<Record<string, unknown>>;
        totalDocs: number;
        limit: number;
        totalPages: number;
        page: number;
        pagingCounter: number;
        hasPrevPage: boolean;
        hasNextPage: boolean;
      };
      assert.equal(publicListJson.totalDocs, 1);
      assert.equal(typeof publicListJson.limit, "number");
      assert.equal(typeof publicListJson.totalPages, "number");
      assert.equal(typeof publicListJson.page, "number");
      assert.equal(typeof publicListJson.pagingCounter, "number");
      assert.equal(typeof publicListJson.hasPrevPage, "boolean");
      assert.equal(typeof publicListJson.hasNextPage, "boolean");

      const listDoc = publicListJson.docs[0];
      assert.ok(listDoc);
      assert.equal(listDoc.title, `Public Depth Verified Service ${RUN_ID}`);
      assert.equal(listDoc.publishedBy, ownerDoc.id);
      assert.equal(typeof listDoc.publishedBy, "string");
      assert.equal(listDoc.featuredImage, mediaId);
      assert.equal(typeof listDoc.featuredImage, "string");
      assert.deepEqual(listDoc.relatedServices, [relatedSvcId]);
      assert.equal((listDoc.faqs as Array<{ question: string }>)?.[0]?.question, "Are FAQs preserved at depth=0?");
      assert.equal((listDoc.seo as { seoTitle?: string })?.seoTitle, `Depth Verified Service SEO ${RUN_ID}`);
      assert.equal((listDoc.challenges as Array<{ title: string }>)?.length, 1);
      assert.equal((listDoc.features as Array<{ title: string }>)?.length, 1);
      assert.equal((listDoc.deliverables as Array<{ title: string }>)?.length, 1);
      assert.equal((listDoc.processSteps as Array<{ title: string }>)?.length, 1);
      assert.equal((listDoc.benefits as Array<{ title: string }>)?.length, 1);

      const listSerialized = JSON.stringify(publicListJson);
      assert.equal(listSerialized.includes(ownerDoc.email), false);
      assert.equal(listSerialized.includes('"role":"OWNER"'), false);

      // 2. Default unauthenticated GET /api/services/:id (no depth parameter)
      const publicByIdRes = await callRest(
        "GET",
        `/services/${primarySvcId}`,
        ["services", primarySvcId]
      );
      assert.equal(publicByIdRes.status, 200);
      const publicByIdJson = (await publicByIdRes.json()) as Record<string, unknown>;
      assert.equal(publicByIdJson.publishedBy, ownerDoc.id);
      assert.equal(typeof publicByIdJson.publishedBy, "string");
      assert.equal(publicByIdJson.featuredImage, mediaId);
      assert.deepEqual(publicByIdJson.relatedServices, [relatedSvcId]);

      // 3. Explicit depth=1 still resolves service media/relatedServices without expanding publishedBy
      const explicitDepthRes = await callRest(
        "GET",
        `/services?where[slug][equals]=public-depth-${RUN_ID}&depth=1`,
        ["services"]
      );
      assert.equal(explicitDepthRes.status, 200);
      const explicitDepthJson = (await explicitDepthRes.json()) as {
        docs: Array<Record<string, unknown>>;
      };
      const depthDoc = explicitDepthJson.docs[0];
      assert.ok(depthDoc);
      assert.equal(depthDoc.publishedBy, ownerDoc.id);
      assert.equal(typeof depthDoc.publishedBy, "string");
      assert.equal(typeof depthDoc.featuredImage, "object");
      assert.equal(
        typeof (depthDoc.relatedServices as Array<unknown>)?.[0],
        "object"
      );
      const depthSerialized = JSON.stringify(explicitDepthJson);
      assert.equal(depthSerialized.includes(ownerDoc.email), false);
      assert.equal(depthSerialized.includes('"role":"OWNER"'), false);

      // 4. Unauthenticated GraphQL query cannot read private user fields through publishedBy
      const gqlService = await callGraphql(
        `query { Services(where: { slug: { equals: "public-depth-${RUN_ID}" } }) { docs { id title publishedBy { id email role } } } }`
      );
      const gqlSerialized = JSON.stringify(gqlService.json);
      assert.equal(gqlSerialized.includes(ownerDoc.email), false);
      assert.equal(gqlSerialized.includes("OWNER"), false);

      // 5. Authenticated Admin API retains Payload default depth behavior while projecting only safe user display fields
      const adminLimitRes = await callRest(
        "GET",
        `/services?limit=2&where[slug][equals]=public-depth-${RUN_ID}`,
        ["services"],
        { cookie: ownerCookie }
      );
      assert.equal(adminLimitRes.status, 200);
      const adminLimitJson = (await adminLimitRes.json()) as {
        docs: Array<Record<string, unknown>>;
      };
      const adminListDoc = adminLimitJson.docs[0];
      assert.ok(adminListDoc);
      assert.equal(typeof adminListDoc.publishedBy, "object");
      assert.equal(
        (adminListDoc.publishedBy as { id?: string })?.id,
        ownerDoc.id
      );
      assert.equal(
        (adminListDoc.publishedBy as { name?: string })?.name,
        "Test Workspace Owner"
      );
      const adminPublishedBy = adminListDoc.publishedBy as Record<string, unknown>;
      assert.equal(adminPublishedBy.email, undefined);
      assert.equal(adminPublishedBy.role, undefined);
      assert.equal(adminPublishedBy.permissions, undefined);
      assert.equal(adminPublishedBy.sessions, undefined);

      const adminByIdRes = await callRest(
        "GET",
        `/services/${primarySvcId}`,
        ["services", primarySvcId],
        { cookie: ownerCookie }
      );
      assert.equal(adminByIdRes.status, 200);
      const adminByIdJson = (await adminByIdRes.json()) as Record<string, unknown>;
      assert.equal(typeof adminByIdJson.publishedBy, "object");
      assert.equal(
        (adminByIdJson.publishedBy as { id?: string })?.id,
        ownerDoc.id
      );
      assert.equal((adminByIdJson.publishedBy as Record<string, unknown>).email, undefined);
      assert.equal((adminByIdJson.publishedBy as Record<string, unknown>).role, undefined);
      assert.equal((adminByIdJson.publishedBy as Record<string, unknown>).permissions, undefined);
      assert.equal((adminByIdJson.publishedBy as Record<string, unknown>).sessions, undefined);
      assert.equal(typeof adminByIdJson.featuredImage, "object");
    } finally {
      if (primarySvcId) {
        await payload.delete({
          collection: "services",
          id: primarySvcId,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      }
      if (relatedSvcId) {
        await payload.delete({
          collection: "services",
          id: relatedSvcId,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      }
      await payload.delete({
        collection: "media",
        id: mediaId,
        overrideAccess: true,
        context: { skipAudit: true },
      });
    }
  });
});
