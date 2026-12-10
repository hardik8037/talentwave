import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { REST_GET } from "@payloadcms/next/routes";
import { getPayload, type Payload } from "payload";
import configPromise from "../src/payload.config";
import {
  PortfolioProjects,
} from "../src/collections/PortfolioProjects";
import { buildDefaultTeamMemberPermissions } from "../src/lib/auth/permissions";
import {
  PORTFOLIO_SEED_PROJECTS,
  runPortfolioProjectsMigration,
} from "../src/lib/migration/portfolioProjectsMigrator";
import {
  createPublishDispatchAfterChangeHook,
  dispatchGitHubPublishEvent,
  resolvePublishDispatchEventType,
} from "../src/lib/publishing/dispatch";

const RUN_ID = `pf-${Date.now().toString(36)}`;

describe("PortfolioProjects Collection, Security, Migration & Dispatch Isolation", () => {
  let payload: Payload;
  let restGet: ReturnType<typeof REST_GET>;
  let ownerDoc: {
    id: string;
    email: string;
    role: "OWNER";
    isActive: true;
  } | null = null;
  let createdOwnerForTest = false;
  const createdIds = {
    portfolioProjects: [] as string[],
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
      where: { role: { equals: "OWNER" } },
      limit: 1,
      overrideAccess: true,
    });

    if (existingOwner.docs[0]) {
      ownerDoc = {
        id: String(existingOwner.docs[0].id),
        email: String(existingOwner.docs[0].email),
        role: "OWNER",
        isActive: true,
      };
    } else {
      const created = await payload.create({
        collection: "users",
        data: {
          name: `Test Owner ${RUN_ID}`,
          email: `pf-owner-${RUN_ID}@example.com`,
          password: `StrongPass!${RUN_ID}99`,
          role: "OWNER",
          isActive: true,
        },
        overrideAccess: true,
      });
      createdOwnerForTest = true;
      createdIds.users.push(String(created.id));
      ownerDoc = {
        id: String(created.id),
        email: String(created.email),
        role: "OWNER",
        isActive: true,
      };
    }
  });

  after(async () => {
    for (const id of createdIds.portfolioProjects) {
      await payload
        .delete({ collection: "portfolio-projects", id, overrideAccess: true })
        .catch(() => undefined);
    }
    if (createdOwnerForTest) {
      for (const id of createdIds.users) {
        await payload
          .delete({ collection: "users", id, overrideAccess: true })
          .catch(() => undefined);
      }
    } else {
      for (const id of createdIds.users) {
        if (id !== ownerDoc?.id) {
          await payload
            .delete({ collection: "users", id, overrideAccess: true })
            .catch(() => undefined);
        }
      }
    }
    await payload.destroy();
  });

  test("registers PortfolioProjects collection cleanly in Payload with all 16 seeded brands published in order", async () => {
    assert.equal(PortfolioProjects.slug, "portfolio-projects");

    const seededRes = await payload.find({
      collection: "portfolio-projects",
      where: {
        legacyId: { in: PORTFOLIO_SEED_PROJECTS.map((item) => item.legacyId) },
      },
      sort: "displayOrder",
      limit: 50,
      overrideAccess: true,
    });
    assert.equal(seededRes.docs.length, 16);
    assert.deepEqual(
      seededRes.docs.slice(0, 6).map((d) => d.clientName),
      [
        "MRP Shop",
        "Ganga Fashions",
        "ATV Bike India",
        "Norbu.ai",
        "Craftkriti",
        "Hotel VD Rooms",
      ]
    );
    assert.equal(seededRes.docs[5].displayOrder, 1);

    const dryRunReport = await runPortfolioProjectsMigration(payload, {
      execute: false,
    });
    assert.equal(dryRunReport.mode, "dry-run");
    assert.equal(dryRunReport.summary.skipped, 16);
    assert.equal(dryRunReport.summary.mediaReused, 13);
  });

  test("rejects unsafe client website URLs, malformed bare domains, and empty servicesDelivered", async () => {
    await assert.rejects(() =>
      payload.create({
        collection: "portfolio-projects",
        data: {
          title: `Bad URL ${RUN_ID}`,
          slug: `bad-url-${RUN_ID}`,
          clientName: "Unsafe Client",
          clientWebsiteUrl: "javascript:alert(1)",
          growthTrack: "india",
          countryMarket: "India",
          servicesDelivered: ["SEO"],
          shortDescription: "Invalid URL test project.",
          editorialStatus: "draft",
          _status: "draft",
        },
        overrideAccess: true,
        context: { skipAudit: true, skipPublishDispatch: true },
      })
    );

    await assert.rejects(() =>
      payload.create({
        collection: "portfolio-projects",
        data: {
          title: `Bad Domain ${RUN_ID}`,
          slug: `bad-domain-${RUN_ID}`,
          clientName: "Bad Domain Client",
          clientDomain: "https://not-a-bare-domain.com/path",
          growthTrack: "australia",
          countryMarket: "Australia",
          servicesDelivered: ["SEO"],
          shortDescription: "Invalid domain test project.",
          editorialStatus: "draft",
          _status: "draft",
        },
        overrideAccess: true,
        context: { skipAudit: true, skipPublishDispatch: true },
      })
    );

    await assert.rejects(() =>
      payload.create({
        collection: "portfolio-projects",
        data: {
          title: `Empty Services ${RUN_ID}`,
          slug: `empty-svc-${RUN_ID}`,
          clientName: "No Services Client",
          growthTrack: "jewellery",
          countryMarket: "Jewellery Brand",
          servicesDelivered: [],
          shortDescription: "Missing required services array.",
          editorialStatus: "draft",
          _status: "draft",
        },
        overrideAccess: true,
        context: { skipAudit: true, skipPublishDispatch: true },
      })
    );
  });

  test("public REST API returns only published portfolio projects and hides draft, in_review, and archived records", async () => {
    const draftDoc = await payload.create({
      collection: "portfolio-projects",
      data: {
        title: `Draft Brand ${RUN_ID}`,
        slug: `draft-brand-${RUN_ID}`,
        clientName: `Draft Brand ${RUN_ID}`,
        growthTrack: "jewellery",
        countryMarket: "Jewellery Brand",
        servicesDelivered: ["AI Reels"],
        shortDescription: "Unpublished draft project that must stay private.",
        editorialStatus: "draft",
        _status: "draft",
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    createdIds.portfolioProjects.push(String(draftDoc.id));

    const archivedDoc = await payload.create({
      collection: "portfolio-projects",
      data: {
        title: `Archived Brand ${RUN_ID}`,
        slug: `archived-brand-${RUN_ID}`,
        clientName: `Archived Brand ${RUN_ID}`,
        growthTrack: "india",
        countryMarket: "Surat, India",
        servicesDelivered: ["SEO"],
        shortDescription: "Archived project that must stay hidden publicly.",
        editorialStatus: "archived",
        _status: "draft",
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    createdIds.portfolioProjects.push(String(archivedDoc.id));

    const publishedOptionalMissingDoc = await payload.create({
      collection: "portfolio-projects",
      data: {
        title: `Minimal Published ${RUN_ID}`,
        slug: `minimal-pub-${RUN_ID}`,
        clientName: `Minimal Published ${RUN_ID}`,
        clientDomain: null,
        clientWebsiteUrl: null,
        growthTrack: "australia",
        countryMarket: "Australia",
        servicesDelivered: ["Web Development"],
        shortDescription:
          "Published project without domain, URL, or logo to verify graceful optional handling.",
        editorialStatus: "published",
        _status: "published",
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    createdIds.portfolioProjects.push(String(publishedOptionalMissingDoc.id));

    const draftQuery = await callRestGet(
      `/portfolio-projects?where[slug][equals]=draft-brand-${RUN_ID}`,
      ["portfolio-projects"]
    );
    assert.equal(draftQuery.status, 200);
    const draftBody = (await draftQuery.json()) as { docs: unknown[] };
    assert.equal(draftBody.docs.length, 0);

    const archivedQuery = await callRestGet(
      `/portfolio-projects?where[slug][equals]=archived-brand-${RUN_ID}`,
      ["portfolio-projects"]
    );
    assert.equal(archivedQuery.status, 200);
    const archivedBody = (await archivedQuery.json()) as { docs: unknown[] };
    assert.equal(archivedBody.docs.length, 0);

    const pubQuery = await callRestGet(
      `/portfolio-projects?where[slug][equals]=minimal-pub-${RUN_ID}`,
      ["portfolio-projects"]
    );
    assert.equal(pubQuery.status, 200);
    const pubBody = (await pubQuery.json()) as {
      docs: Array<{ clientName: string; clientWebsiteUrl: string | null }>;
    };
    assert.equal(pubBody.docs.length, 1);
    assert.equal(pubBody.docs[0].clientName, `Minimal Published ${RUN_ID}`);
    assert.equal(pubBody.docs[0].clientWebsiteUrl, null);
  });

  test("enforces editorial RBAC on PortfolioProjects: editors save drafts/in_review, cannot publish", async () => {
    const perms = buildDefaultTeamMemberPermissions();
    perms.portfolioProjects = { view: true, create: true, edit: true, delete: false };
    perms.publishing = { publish: false, unpublish: false, archive: false };

    const editorUser = await payload.create({
      collection: "users",
      data: {
        name: `Portfolio Editor ${RUN_ID}`,
        email: `pf-editor-${RUN_ID}@example.com`,
        password: `StrongPass!${RUN_ID}88`,
        role: "TEAM_MEMBER",
        isActive: true,
        permissions: perms,
      },
      user: ownerDoc ?? undefined,
      overrideAccess: true,
    });
    createdIds.users.push(String(editorUser.id));

    const createdByEditor = await payload.create({
      collection: "portfolio-projects",
      data: {
        title: `Editor Draft ${RUN_ID}`,
        slug: `editor-draft-${RUN_ID}`,
        clientName: `Editor Client ${RUN_ID}`,
        growthTrack: "india",
        countryMarket: "India",
        servicesDelivered: ["SEO"],
        shortDescription: "Draft created by portfolio editor.",
        editorialStatus: "draft",
        _status: "draft",
      },
      user: editorUser,
      overrideAccess: false,
      context: { skipAudit: true, skipPublishDispatch: true },
    });
    createdIds.portfolioProjects.push(String(createdByEditor.id));
    assert.equal(createdByEditor.editorialStatus, "draft");

    await assert.rejects(() =>
      payload.update({
        collection: "portfolio-projects",
        id: String(createdByEditor.id),
        data: {
          editorialStatus: "published",
          _status: "published",
        },
        user: editorUser,
        overrideAccess: false,
        context: { skipAudit: true, skipPublishDispatch: true },
      })
    );
  });

  test("isolates publishing webhooks: portfolio-projects dispatches portfolio_publish only and never cms_publish", async () => {
    assert.equal(
      resolvePublishDispatchEventType("portfolio-projects"),
      "portfolio_publish"
    );
    assert.equal(
      resolvePublishDispatchEventType("portfolio-projects", "cms_publish"),
      "portfolio_publish"
    );
    assert.equal(resolvePublishDispatchEventType("pages"), "cms_publish");
    assert.equal(resolvePublishDispatchEventType("services"), "cms_publish");

    const dispatchedPayloads: Array<{
      url: string;
      event_type: string;
      client_payload: Record<string, unknown>;
    }> = [];

    const mockFetch = async (
      input: string | URL | Request,
      init?: RequestInit
    ) => {
      const parsedBody = JSON.parse(String(init?.body ?? "{}")) as {
        event_type: string;
        client_payload: Record<string, unknown>;
      };
      dispatchedPayloads.push({
        url: String(input),
        event_type: parsedBody.event_type,
        client_payload: parsedBody.client_payload,
      });
      return new Response(null, { status: 204 });
    };

    const result = await dispatchGitHubPublishEvent({
      resource: "portfolio-projects",
      slug: "hotel-vd-rooms",
      action: "publish",
      fetchFn: mockFetch,
      env: {
        GITHUB_DEPLOY_DISPATCH_ENABLED: true,
        GITHUB_DEPLOY_REPO: "hardik8037/talentwave",
        GITHUB_DEPLOY_PAT: "ghp_mock_token_for_unit_test",
      },
    });

    assert.equal(result.dispatched, true);
    assert.equal(result.eventType, "portfolio_publish");
    assert.equal(dispatchedPayloads.length, 1);
    assert.equal(dispatchedPayloads[0].event_type, "portfolio_publish");
    assert.equal(dispatchedPayloads[0].client_payload.resource, "portfolio-projects");
    assert.equal(dispatchedPayloads[0].client_payload.slug, "hotel-vd-rooms");

    // Draft-only changes should never dispatch even when PortfolioProjects is updated
    const origFetch = globalThis.fetch;
    let unexpectedCalls = 0;
    globalThis.fetch = (async () => {
      unexpectedCalls += 1;
      return new Response(null, { status: 204 });
    }) as typeof fetch;

    try {
      const hook = createPublishDispatchAfterChangeHook(
        "portfolio-projects",
        "portfolio_publish"
      );
      await hook({
        data: {},
        doc: {
          slug: "draft-only",
          editorialStatus: "draft",
          _status: "draft",
        },
        previousDoc: {
          slug: "draft-only",
          editorialStatus: "draft",
          _status: "draft",
        },
        req: { context: {} } as never,
        operation: "update",
        collection: PortfolioProjects as never,
        context: {},
      });
      assert.equal(unexpectedCalls, 0);
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
