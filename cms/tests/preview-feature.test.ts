import "dotenv/config";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { after, before, describe, test } from "node:test";
import { isLivePreviewEvent } from "@payloadcms/live-preview";
import { REST_POST } from "@payloadcms/next/routes";
import { getPayload, type Payload, type PayloadRequest } from "payload";

import { BlogPosts } from "../src/collections/BlogPosts";
import { Pages } from "../src/collections/Pages";
import { Services } from "../src/collections/Services";
import {
  buildDefaultTeamMemberPermissions,
  type AuthUserLike,
} from "../src/lib/auth/permissions";
import { getEnv } from "../src/lib/env";
import { authorizePreviewRequest } from "../src/lib/preview/access";
import { loadPreviewShellContext } from "../src/lib/preview/data";
import {
  mapPreviewBlogPost,
  mapPreviewPage,
  mapPreviewService,
  resolvePreviewMediaUrl,
  sanitizePreviewHref,
} from "../src/lib/preview/mappers";
import {
  createPreviewToken,
  verifyPreviewToken,
} from "../src/lib/preview/token";
import {
  clearLivePreviewUrlCache,
  createLivePreviewURL,
  createPreviewURL,
  LIVE_PREVIEW_BREAKPOINTS,
} from "../src/lib/preview/url";
import configPromise from "../src/payload.config";

const RUN_ID = `prv-${Date.now().toString(36)}`;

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

describe("Payload CMS Draft Preview Integration & Security", () => {
  let payload: Payload;
  let restPost: ReturnType<typeof REST_POST>;

  const createdIds = {
    users: [] as string[],
    pages: [] as string[],
    services: [] as string[],
    blogPosts: [] as string[],
    categories: [] as string[],
  };

  let editorUser!: AuthUserLike & { id: string; email: string };
  let editorCookie = "";
  let otherUser!: AuthUserLike & { id: string; email: string };
  let otherCookie = "";
  let categoryId = "";

  let draftPageId = "";
  let reviewPageId = "";
  let publishedPageId = "";
  let archivedPageId = "";
  let draftServiceId = "";
  let draftPostId = "";

  const editorPassword = `PreviewEditor!${RUN_ID}A9`;
  const otherPassword = `PreviewOther!${RUN_ID}B8`;

  async function loginAs(email: string, password: string): Promise<string> {
    const req = new Request("http://localhost:3001/api/users/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
    const res = await restPost(req, {
      params: Promise.resolve({ slug: ["users", "login"] }),
    });
    assert.equal(res.status, 200, `Login should succeed for ${email}`);
    return extractCookiePair(res.headers.get("set-cookie"));
  }

  before(async () => {
    const resolvedConfig = await configPromise;
    payload = await getPayload({ config: resolvedConfig });
    restPost = REST_POST(resolvedConfig);

    const editorPerms = buildDefaultTeamMemberPermissions();
    editorPerms.pages = { view: true, create: true, edit: true, delete: false };
    editorPerms.services = {
      view: true,
      create: true,
      edit: true,
      delete: false,
    };
    editorPerms.blogs = { view: true, create: true, edit: true, delete: false };
    editorPerms.publishing = {
      publish: true,
      unpublish: true,
      archive: true,
    };

    const createdEditor = await payload.create({
      collection: "users",
      data: {
        name: `Preview Editor ${RUN_ID}`,
        email: `preview-editor-${RUN_ID}@talentwavedigital.invalid`,
        password: editorPassword,
        role: "TEAM_MEMBER",
        isActive: true,
        permissions: editorPerms,
      },
      overrideAccess: true,
      context: { skipAudit: true, allowSystemUserMutation: true },
    });
    editorUser = {
      id: String(createdEditor.id),
      email: String(createdEditor.email),
      role: "TEAM_MEMBER",
      isActive: true,
      permissions: editorPerms,
    };
    createdIds.users.push(editorUser.id);
    editorCookie = await loginAs(editorUser.email, editorPassword);

    const otherPerms = buildDefaultTeamMemberPermissions();
    otherPerms.pages = { view: true, create: false, edit: false, delete: false };
    const createdOther = await payload.create({
      collection: "users",
      data: {
        name: `Preview Other ${RUN_ID}`,
        email: `preview-other-${RUN_ID}@talentwavedigital.invalid`,
        password: otherPassword,
        role: "TEAM_MEMBER",
        isActive: true,
        permissions: otherPerms,
      },
      overrideAccess: true,
      context: { skipAudit: true, allowSystemUserMutation: true },
    });
    otherUser = {
      id: String(createdOther.id),
      email: String(createdOther.email),
      role: "TEAM_MEMBER",
      isActive: true,
      permissions: otherPerms,
    };
    createdIds.users.push(otherUser.id);
    otherCookie = await loginAs(otherUser.email, otherPassword);

    const category = await payload.create({
      collection: "blog-categories",
      data: {
        name: `Preview Category ${RUN_ID}`,
        slug: `preview-category-${RUN_ID}`,
      },
      overrideAccess: true,
      context: { skipAudit: true },
    });
    categoryId = String(category.id);
    createdIds.categories.push(categoryId);

    const draftPage = await payload.create({
      collection: "pages",
      draft: true,
      data: {
        title: `Draft About Preview ${RUN_ID}`,
        slug: `draft-about-${RUN_ID}`,
        pageTemplate: "about",
        summary: "Draft page preview summary",
        editorialStatus: "draft",
        sections: [
          {
            blockType: "heroSection",
            eyebrow: "DRAFT EYEBROW",
            heading: "Draft Hero Heading",
            subheading: "Unpublished hero copy",
          },
        ],
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    draftPageId = String(draftPage.id);
    createdIds.pages.push(draftPageId);

    const reviewPage = await payload.create({
      collection: "pages",
      draft: true,
      data: {
        title: `Review Legal Preview ${RUN_ID}`,
        slug: `review-legal-${RUN_ID}`,
        pageTemplate: "legal",
        editorialStatus: "in_review",
        content: minimalLexicalDoc("In-review legal draft body."),
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    reviewPageId = String(reviewPage.id);
    createdIds.pages.push(reviewPageId);

    const publishedPage = await payload.create({
      collection: "pages",
      data: {
        title: `Published Page ${RUN_ID}`,
        slug: `published-page-${RUN_ID}`,
        pageTemplate: "standard",
        editorialStatus: "published",
        _status: "published",
        content: minimalLexicalDoc("Already published body."),
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    publishedPageId = String(publishedPage.id);
    createdIds.pages.push(publishedPageId);

    const archivedPage = await payload.create({
      collection: "pages",
      draft: true,
      data: {
        title: `Archived Page ${RUN_ID}`,
        slug: `archived-page-${RUN_ID}`,
        pageTemplate: "standard",
        editorialStatus: "archived",
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    archivedPageId = String(archivedPage.id);
    createdIds.pages.push(archivedPageId);

    const draftService = await payload.create({
      collection: "services",
      draft: true,
      data: {
        title: `Draft Service ${RUN_ID}`,
        slug: `draft-service-${RUN_ID}`,
        category: "Creative & Engineering",
        categoryNumber: "02",
        serviceNumber: "05",
        shortDescription: "Draft service short positioning",
        fullDescription: minimalLexicalDoc("Draft service overview body."),
        editorialStatus: "draft",
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    draftServiceId = String(draftService.id);
    createdIds.services.push(draftServiceId);

    const draftPost = await payload.create({
      collection: "blog-posts",
      draft: true,
      data: {
        title: `Draft Blog Article ${RUN_ID}`,
        slug: `draft-blog-${RUN_ID}`,
        excerpt: "Draft excerpt for preview validation.",
        category: categoryId,
        content: minimalLexicalDoc("Draft article rich body content."),
        editorialStatus: "draft",
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    draftPostId = String(draftPost.id);
    createdIds.blogPosts.push(draftPostId);
  });

  after(async () => {
    for (const id of createdIds.blogPosts) {
      await payload
        .delete({ collection: "blog-posts", id, overrideAccess: true })
        .catch(() => {});
    }
    for (const id of createdIds.services) {
      await payload
        .delete({ collection: "services", id, overrideAccess: true })
        .catch(() => {});
    }
    for (const id of createdIds.pages) {
      await payload
        .delete({ collection: "pages", id, overrideAccess: true })
        .catch(() => {});
    }
    for (const id of createdIds.categories) {
      await payload
        .delete({ collection: "blog-categories", id, overrideAccess: true })
        .catch(() => {});
    }
    for (const id of createdIds.users) {
      await payload
        .delete({ collection: "users", id, overrideAccess: true })
        .catch(() => {});
    }
  });

  test("attaches createPreviewURL and admin.livePreview with breakpoints to Pages, Services, and BlogPosts", async () => {
    assert.equal(typeof Pages.admin?.preview, "function");
    assert.equal(typeof Services.admin?.preview, "function");
    assert.equal(typeof BlogPosts.admin?.preview, "function");

    assert.equal(typeof Pages.admin?.livePreview?.url, "function");
    assert.equal(typeof Services.admin?.livePreview?.url, "function");
    assert.equal(typeof BlogPosts.admin?.livePreview?.url, "function");

    const bpNames = LIVE_PREVIEW_BREAKPOINTS.map((b) => b.name);
    assert.deepEqual(bpNames, ["mobile", "tablet", "desktop"]);
    assert.deepEqual(Pages.admin?.livePreview?.breakpoints, LIVE_PREVIEW_BREAKPOINTS);
    assert.deepEqual(Services.admin?.livePreview?.breakpoints, LIVE_PREVIEW_BREAKPOINTS);
    assert.deepEqual(BlogPosts.admin?.livePreview?.breakpoints, LIVE_PREVIEW_BREAKPOINTS);

    const previewFn = createPreviewURL("pages");
    const mockReq = { user: editorUser } as unknown as PayloadRequest;
    const urlStr = await previewFn(
      { id: draftPageId },
      { locale: "en", req: mockReq, token: null },
    );
    assert.ok(urlStr, "Expected signed preview URL for authorized user");
    const parsed = new URL(urlStr);
    assert.equal(parsed.pathname, "/preview");
    const token = parsed.searchParams.get("token");
    assert.ok(token, "Expected token query parameter");
    const claims = verifyPreviewToken(token);
    assert.ok(claims);
    assert.equal(claims.sub, editorUser.id);
    assert.equal(claims.collection, "pages");
    assert.equal(claims.doc, draftPageId);

    const unsavedUrl = await previewFn(
      {},
      { locale: "en", req: mockReq, token: null },
    );
    assert.equal(unsavedUrl, null);
  });

  test("createLivePreviewURL stays stable across repeated evaluations and enforces origin/permissions", async () => {
    clearLivePreviewUrlCache();
    const liveFn = createLivePreviewURL("pages");
    const locale = { code: "en", label: "English" };
    const reqWithSid = {
      user: { ...editorUser, _sid: "session-alpha" },
    } as unknown as PayloadRequest;

    const firstUrl = await liveFn({
      data: { id: draftPageId, title: "Typing 1" },
      locale,
      payload,
      req: reqWithSid,
    });
    const secondUrl = await liveFn({
      data: { id: draftPageId, title: "Typing 2" },
      locale,
      payload,
      req: reqWithSid,
    });

    assert.equal(typeof firstUrl, "string");
    assert.ok(firstUrl && firstUrl.length > 0);
    assert.equal(
      firstUrl,
      secondUrl,
      "Live Preview iframe URL must stay identical across edits/saves to avoid iframe reloads",
    );

    const parsed = new URL(firstUrl);
    assert.equal(parsed.pathname, "/preview");
    assert.equal(parsed.searchParams.get("live"), "1");
    const token = parsed.searchParams.get("token")!;
    const claims = verifyPreviewToken(token);
    assert.ok(claims);
    assert.equal(claims.sub, editorUser.id);
    assert.equal(claims.doc, draftPageId);

    // Different user/session gets its own scoped token
    const otherReq = {
      user: { ...otherUser, _sid: "session-beta" },
    } as unknown as PayloadRequest;
    const otherUrl = await liveFn({
      data: { id: draftPageId },
      locale,
      payload,
      req: otherReq,
    });
    assert.notEqual(otherUrl, firstUrl);

    // Inactive or unauthorized user receives empty URL
    const inactiveReq = {
      user: { ...editorUser, isActive: false },
    } as unknown as PayloadRequest;
    assert.equal(
      await liveFn({
        data: { id: draftPageId },
        locale,
        payload,
        req: inactiveReq,
      }),
      "",
    );

    // Validate postMessage origin check strictly rejects external origins
    const cmsOrigin = new URL(getEnv().NEXT_PUBLIC_CMS_URL).origin;
    assert.equal(
      isLivePreviewEvent(
        {
          origin: cmsOrigin,
          data: { type: "payload-live-preview", data: {} },
        } as MessageEvent,
        cmsOrigin,
      ),
      true,
    );
    assert.equal(
      isLivePreviewEvent(
        {
          origin: "https://attacker.example",
          data: { type: "payload-live-preview", data: { title: "Spoofed" } },
        } as MessageEvent,
        cmsOrigin,
      ),
      false,
    );
  });

  test("rejects tampered, malformed, and expired preview tokens", () => {
    const validToken = createPreviewToken({
      userId: editorUser.id,
      collection: "pages",
      documentId: draftPageId,
    });
    assert.ok(verifyPreviewToken(validToken));

    const [payloadPart, sigPart] = validToken.split(".");
    const tamperedSig = `${sigPart.startsWith("A") ? "B" : "A"}${sigPart.slice(1)}`;
    assert.equal(verifyPreviewToken(`${payloadPart}.${tamperedSig}`), null);
    assert.equal(verifyPreviewToken("not-a-valid-token"), null);

    // Manually mint an expired token signed with PAYLOAD_SECRET
    const now = Math.floor(Date.now() / 1000);
    const expiredPayload = Buffer.from(
      JSON.stringify({
        v: 1,
        sub: editorUser.id,
        collection: "pages",
        doc: draftPageId,
        iat: now - 600,
        exp: now - 300,
        jti: "expired-test-jti",
      }),
    ).toString("base64url");
    const expiredSig = createHmac("sha256", getEnv().PAYLOAD_SECRET)
      .update(expiredPayload)
      .digest("base64url");
    assert.equal(verifyPreviewToken(`${expiredPayload}.${expiredSig}`), null);
  });

  test("authorizes draft and in_review documents for the matching session user across pages, services, and blog-posts", async () => {
    const headers = new Headers({
      cookie: editorCookie,
      "sec-fetch-site": "same-origin",
    });

    const pageToken = createPreviewToken({
      userId: editorUser.id,
      collection: "pages",
      documentId: draftPageId,
    });
    const pageClaims = verifyPreviewToken(pageToken);
    assert.ok(pageClaims);
    const pageDoc = await authorizePreviewRequest({
      payload,
      headers,
      claims: pageClaims,
    });
    assert.ok(pageDoc);
    const mappedPage = mapPreviewPage(pageDoc);
    assert.equal(mappedPage.title, `Draft About Preview ${RUN_ID}`);
    assert.equal(mappedPage.pageTemplate, "about");
    assert.equal(mappedPage.editorialStatus, "draft");

    const reviewToken = createPreviewToken({
      userId: editorUser.id,
      collection: "pages",
      documentId: reviewPageId,
    });
    const reviewDoc = await authorizePreviewRequest({
      payload,
      headers,
      claims: verifyPreviewToken(reviewToken)!,
    });
    assert.ok(reviewDoc);
    assert.equal(mapPreviewPage(reviewDoc).editorialStatus, "in_review");

    const serviceToken = createPreviewToken({
      userId: editorUser.id,
      collection: "services",
      documentId: draftServiceId,
    });
    const serviceDoc = await authorizePreviewRequest({
      payload,
      headers,
      claims: verifyPreviewToken(serviceToken)!,
    });
    assert.ok(serviceDoc);
    assert.equal(
      mapPreviewService(serviceDoc).title,
      `Draft Service ${RUN_ID}`,
    );

    const postToken = createPreviewToken({
      userId: editorUser.id,
      collection: "blog-posts",
      documentId: draftPostId,
    });
    const postDoc = await authorizePreviewRequest({
      payload,
      headers,
      claims: verifyPreviewToken(postToken)!,
    });
    assert.ok(postDoc);
    const mappedPost = mapPreviewBlogPost(postDoc, "http://localhost:3001");
    assert.equal(mappedPost.title, `Draft Blog Article ${RUN_ID}`);
    assert.equal(mappedPost.category, `Preview Category ${RUN_ID}`);
  });

  test("rejects unauthenticated requests, session mismatch, revoked permissions, published, archived, and missing documents", async () => {
    const editorHeaders = new Headers({
      cookie: editorCookie,
      "sec-fetch-site": "same-origin",
    });
    const otherHeaders = new Headers({
      cookie: otherCookie,
      "sec-fetch-site": "same-origin",
    });

    const draftToken = createPreviewToken({
      userId: editorUser.id,
      collection: "pages",
      documentId: draftPageId,
    });
    const draftClaims = verifyPreviewToken(draftToken)!;

    // 1. Unauthenticated request
    assert.equal(
      await authorizePreviewRequest({
        payload,
        headers: new Headers(),
        claims: draftClaims,
      }),
      null,
    );

    // 2. Wrong authenticated user session
    assert.equal(
      await authorizePreviewRequest({
        payload,
        headers: otherHeaders,
        claims: draftClaims,
      }),
      null,
    );

    // 3. Published document
    const pubClaims = verifyPreviewToken(
      createPreviewToken({
        userId: editorUser.id,
        collection: "pages",
        documentId: publishedPageId,
      }),
    )!;
    assert.equal(
      await authorizePreviewRequest({
        payload,
        headers: editorHeaders,
        claims: pubClaims,
      }),
      null,
    );

    // 4. Archived document
    const archClaims = verifyPreviewToken(
      createPreviewToken({
        userId: editorUser.id,
        collection: "pages",
        documentId: archivedPageId,
      }),
    )!;
    assert.equal(
      await authorizePreviewRequest({
        payload,
        headers: editorHeaders,
        claims: archClaims,
      }),
      null,
    );

    // 5. Missing/deleted document ID
    const missingClaims = verifyPreviewToken(
      createPreviewToken({
        userId: editorUser.id,
        collection: "pages",
        documentId: "00000000-0000-4000-8000-000000000000",
      }),
    )!;
    assert.equal(
      await authorizePreviewRequest({
        payload,
        headers: editorHeaders,
        claims: missingClaims,
      }),
      null,
    );

    // 6. Revoked permission mid-session (token still valid, permission removed from DB)
    const revokedPerms = buildDefaultTeamMemberPermissions();
    revokedPerms.pages = {
      view: false,
      create: false,
      edit: false,
      delete: false,
    };
    await payload.update({
      collection: "users",
      id: editorUser.id,
      data: { permissions: revokedPerms },
      overrideAccess: true,
      context: { skipAudit: true, allowSystemUserMutation: true },
    });
    assert.equal(
      await authorizePreviewRequest({
        payload,
        headers: editorHeaders,
        claims: draftClaims,
      }),
      null,
    );
  });

  test("loadPreviewShellContext excludes unpublished drafts and sanitizes preview URLs safely", async () => {
    const shell = await loadPreviewShellContext({
      payload,
      headers: new Headers(),
      collection: "blog-posts",
      pageTemplate: "blog-overview",
    });

    assert.ok(
      !shell.publishedServices.some((s) => s.slug === `draft-service-${RUN_ID}`),
      "Unpublished service draft must not appear in shell service catalog",
    );
    assert.ok(
      !shell.publishedArticles.some((a) => a.slug === `draft-blog-${RUN_ID}`),
      "Unpublished blog draft must not appear in shell blog catalog",
    );

    assert.equal(sanitizePreviewHref("javascript:alert(1)"), null);
    assert.equal(sanitizePreviewHref("//evil.example/phish"), null);
    assert.equal(sanitizePreviewHref("/contact"), "/contact");
    assert.equal(
      resolvePreviewMediaUrl(
        { url: "/api/media/file/sample.webp" },
        "https://cms.talentwavedigital.com",
        "/images/logo.png",
      ),
      "https://cms.talentwavedigital.com/api/media/file/sample.webp",
    );
  });
});
