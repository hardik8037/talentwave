import "dotenv/config";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { REST_GET, REST_POST } from "@payloadcms/next/routes";
import { getPayload, type Payload } from "payload";
import {
  buildDefaultTeamMemberPermissions,
  type AuthUserLike,
} from "../src/lib/auth/permissions";
import { validateStrongPassword } from "../src/lib/auth/passwordPolicy";
import configPromise from "../src/payload.config";

const RUN_ID = Date.now().toString(36);
const TEST_DOMAIN = `test-acct-${RUN_ID}.talentwavedigital.invalid`;

function extractCookiePair(setCookieHeader: string | null): string {
  assert.ok(setCookieHeader, "Expected Set-Cookie header from login response");
  const match = /payload-token=[^;]+/.exec(setCookieHeader);
  assert.ok(match, `Expected payload-token cookie in '${setCookieHeader}'`);
  return match[0];
}

describe("Talentwave Digital CMS — Account Settings, Password Change & Navigation", () => {
  let payload: Payload;
  let restGet: ReturnType<typeof REST_GET>;
  let restPost: ReturnType<typeof REST_POST>;

  const createdUserIds: string[] = [];
  const createdUserEmails: string[] = [];

  const ownerEmail = `owner@${TEST_DOMAIN}`;
  const ownerInitialPassword = `OwnerInit!${RUN_ID}A9`;
  const ownerUpdatedPassword = `OwnerNext!${RUN_ID}Z7`;
  let ownerUserId = "";

  const teamEmail = `member@${TEST_DOMAIN}`;
  const teamInitialPassword = `TeamInit!${RUN_ID}B4`;
  const teamUpdatedPassword = `TeamNext!${RUN_ID}Y2`;
  let teamUserId = "";

  async function callRest(
    method: "GET" | "POST",
    urlPath: string,
    slug: string[],
    options: {
      cookie?: string;
      body?: unknown;
      omitOriginHeaders?: boolean;
    } = {}
  ): Promise<Response> {
    const headers = new Headers();
    if (options.cookie) {
      headers.set("cookie", options.cookie);
      if (!options.omitOriginHeaders) {
        headers.set("origin", "http://localhost:3001");
        headers.set("sec-fetch-site", "same-origin");
      }
    }

    let bodyInit: BodyInit | undefined;
    if (options.body !== undefined) {
      headers.set("content-type", "application/json");
      bodyInit = JSON.stringify(options.body);
    }

    const req = new Request(`http://localhost:3001/api${urlPath}`, {
      method,
      headers,
      body: bodyInit,
    });
    const context = { params: Promise.resolve({ slug }) };

    return method === "GET" ? restGet(req, context) : restPost(req, context);
  }

  async function loginViaRest(email: string, password: string): Promise<string> {
    const res = await callRest("POST", "/users/login", ["users", "login"], {
      body: { email, password },
    });
    assert.equal(res.status, 200, `Expected 200 login for ${email}`);
    return extractCookiePair(res.headers.get("set-cookie"));
  }

  async function getCurrentMe(cookie: string) {
    const res = await callRest("GET", "/users/me", ["users", "me"], {
      cookie,
    });
    assert.equal(res.status, 200);
    return (await res.json()) as {
      user?: (AuthUserLike & { id: string; email: string }) | null;
    };
  }

  before(async () => {
    const resolvedConfig = await configPromise;
    payload = await getPayload({ config: resolvedConfig });
    restGet = REST_GET(resolvedConfig);
    restPost = REST_POST(resolvedConfig);

    const owner = await payload.create({
      collection: "users",
      data: {
        name: "Test Account Owner",
        email: ownerEmail,
        password: ownerInitialPassword,
        role: "OWNER",
        isActive: true,
      },
      overrideAccess: true,
      context: { allowProvisionScript: true, skipUserAudit: true },
    });
    ownerUserId = String(owner.id);
    createdUserIds.push(ownerUserId);
    createdUserEmails.push(ownerEmail);

    const memberPermissions = buildDefaultTeamMemberPermissions();
    memberPermissions.dashboard = { view: true };
    memberPermissions.blogs = {
      view: true,
      create: true,
      edit: true,
      delete: false,
    };

    const member = await payload.create({
      collection: "users",
      data: {
        name: "Test Team Member",
        email: teamEmail,
        password: teamInitialPassword,
        role: "TEAM_MEMBER",
        isActive: true,
        permissions: memberPermissions,
      },
      overrideAccess: true,
      context: { allowProvisionScript: true, skipUserAudit: true },
    });
    teamUserId = String(member.id);
    createdUserIds.push(teamUserId);
    createdUserEmails.push(teamEmail);
  });

  after(async () => {
    if (createdUserIds.length > 0) {
      await payload.db.pool.query(
        `DELETE FROM audit_logs WHERE record_id = ANY($1) OR actor_email = ANY($2)`,
        [createdUserIds, createdUserEmails]
      );
    }

    for (const userId of [...createdUserIds].reverse()) {
      try {
        await payload.db.pool.query(`DELETE FROM users WHERE id = $1`, [userId]);
      } catch {
        // Ignore cleanup leftovers
      }
    }

    await payload.destroy();
  });

  test("1. Shared password policy enforces minimum length and character complexity", () => {
    assert.equal(validateStrongPassword("ValidPass123!").valid, true);
    assert.equal(validateStrongPassword("Short1!A").valid, false);
    assert.equal(validateStrongPassword("alllowercase123!").valid, false);
    assert.equal(validateStrongPassword("ALLUPPERCASE123!").valid, false);
    assert.equal(validateStrongPassword("NoNumbersHere!").valid, false);
    assert.equal(validateStrongPassword(null).valid, false);
  });

  test("2. Admin navigation and My Account components are wired in Payload config and importMap", async () => {
    const resolvedConfig = await configPromise;
    const components = resolvedConfig.admin?.components;
    assert.ok(components, "Expected admin.components configuration");
    assert.ok(
      components.beforeNavLinks?.some((item) =>
        String(item).includes("DashboardNavLink")
      ),
      "Expected DashboardNavLink in admin.components.beforeNavLinks"
    );
    assert.ok(
      components.actions?.some((item) =>
        String(item).includes("HeaderAccountMenu")
      ),
      "Expected HeaderAccountMenu in admin.components.actions"
    );

    const importMapPath = path.resolve(
      process.cwd(),
      "src/app/(payload)/admin/importMap.js"
    );
    const importMapText = await fs.readFile(importMapPath, "utf8");
    assert.ok(importMapText.includes("DashboardNavLink"));
    assert.ok(importMapText.includes("HeaderAccountMenu"));
    assert.ok(importMapText.includes("AccountView"));
  });

  test("3. Unauthenticated and CSRF-missing requests to /api/users/change-password are rejected", async () => {
    const unauthRes = await callRest(
      "POST",
      "/users/change-password",
      ["users", "change-password"],
      {
        body: {
          currentPassword: teamInitialPassword,
          newPassword: teamUpdatedPassword,
          confirmPassword: teamUpdatedPassword,
        },
      }
    );
    assert.equal(unauthRes.status, 401);

    const sessionCookie = await loginViaRest(teamEmail, teamInitialPassword);
    const noCsrfRes = await callRest(
      "POST",
      "/users/change-password",
      ["users", "change-password"],
      {
        cookie: sessionCookie,
        omitOriginHeaders: true,
        body: {
          currentPassword: teamInitialPassword,
          newPassword: teamUpdatedPassword,
          confirmPassword: teamUpdatedPassword,
        },
      }
    );
    assert.equal(noCsrfRes.status, 401);
  });

  test("4. Wrong current password, mismatch confirmation, reuse, and weak passwords are rejected without mutating password", async () => {
    const cookie = await loginViaRest(teamEmail, teamInitialPassword);

    const wrongCurrent = await callRest(
      "POST",
      "/users/change-password",
      ["users", "change-password"],
      {
        cookie,
        body: {
          currentPassword: "WrongCurrentPassword123!",
          newPassword: teamUpdatedPassword,
          confirmPassword: teamUpdatedPassword,
        },
      }
    );
    assert.equal(wrongCurrent.status, 401);

    const mismatch = await callRest(
      "POST",
      "/users/change-password",
      ["users", "change-password"],
      {
        cookie,
        body: {
          currentPassword: teamInitialPassword,
          newPassword: teamUpdatedPassword,
          confirmPassword: `${teamUpdatedPassword}diff`,
        },
      }
    );
    assert.equal(mismatch.status, 400);

    const samePassword = await callRest(
      "POST",
      "/users/change-password",
      ["users", "change-password"],
      {
        cookie,
        body: {
          currentPassword: teamInitialPassword,
          newPassword: teamInitialPassword,
          confirmPassword: teamInitialPassword,
        },
      }
    );
    assert.equal(samePassword.status, 400);

    const weakPassword = await callRest(
      "POST",
      "/users/change-password",
      ["users", "change-password"],
      {
        cookie,
        body: {
          currentPassword: teamInitialPassword,
          newPassword: "weak",
          confirmPassword: "weak",
        },
      }
    );
    assert.equal(weakPassword.status, 400);

    // Original password still works
    await loginViaRest(teamEmail, teamInitialPassword);
  });

  test("5. TEAM_MEMBER password change updates credentials, invalidates other sessions, and logs safely without exposing secrets", async () => {
    const primarySession = await loginViaRest(teamEmail, teamInitialPassword);
    const secondarySession = await loginViaRest(teamEmail, teamInitialPassword);

    // Both sessions active before password change
    assert.equal((await getCurrentMe(primarySession)).user?.id, teamUserId);
    assert.equal((await getCurrentMe(secondarySession)).user?.id, teamUserId);

    const changeRes = await callRest(
      "POST",
      "/users/change-password",
      ["users", "change-password"],
      {
        cookie: primarySession,
        body: {
          currentPassword: teamInitialPassword,
          newPassword: teamUpdatedPassword,
          confirmPassword: teamUpdatedPassword,
        },
      }
    );
    assert.equal(changeRes.status, 200);
    const changeBody = (await changeRes.json()) as {
      message?: string;
      invalidatedOtherSessions?: number;
    };
    assert.ok(changeBody.message?.includes("Password updated"));
    assert.ok((changeBody.invalidatedOtherSessions ?? 0) >= 1);

    // Ensure response text does not echo passwords
    const serializedResponse = JSON.stringify(changeBody);
    assert.equal(serializedResponse.includes(teamInitialPassword), false);
    assert.equal(serializedResponse.includes(teamUpdatedPassword), false);

    // Primary session remains authenticated; secondary session MUST be invalidated
    assert.equal((await getCurrentMe(primarySession)).user?.id, teamUserId);
    assert.equal((await getCurrentMe(secondarySession)).user ?? null, null);

    // Old password rejected, new password accepted
    const oldLoginRes = await callRest("POST", "/users/login", ["users", "login"], {
      body: { email: teamEmail, password: teamInitialPassword },
    });
    assert.equal(oldLoginRes.status, 401);

    const freshLoginCookie = await loginViaRest(teamEmail, teamUpdatedPassword);
    assert.equal((await getCurrentMe(freshLoginCookie)).user?.id, teamUserId);

    // Verify audit logs never contain plaintext passwords or password-verification login noise
    const auditResult = await payload.find({
      collection: "audit-logs",
      where: {
        recordId: { equals: teamUserId },
      },
      sort: "-timestamp",
      limit: 10,
      overrideAccess: true,
    });

    const passwordUpdateEntry = auditResult.docs.find(
      (doc) =>
        doc.action === "USER_UPDATE" &&
        typeof doc.summary === "string" &&
        doc.summary.includes("Updated account password")
    );
    assert.ok(passwordUpdateEntry, "Expected sanitized password change audit log");
    const serializedAudit = JSON.stringify(auditResult.docs);
    assert.equal(serializedAudit.includes(teamInitialPassword), false);
    assert.equal(serializedAudit.includes(teamUpdatedPassword), false);
  });

  test("6. OWNER password change preserves OWNER governance, rotates password, and revokes other sessions", async () => {
    const ownerPrimary = await loginViaRest(ownerEmail, ownerInitialPassword);
    const ownerSecondary = await loginViaRest(ownerEmail, ownerInitialPassword);

    const res = await callRest(
      "POST",
      "/users/change-password",
      ["users", "change-password"],
      {
        cookie: ownerPrimary,
        body: {
          currentPassword: ownerInitialPassword,
          newPassword: ownerUpdatedPassword,
          confirmPassword: ownerUpdatedPassword,
        },
      }
    );
    assert.equal(res.status, 200);

    // Primary remains authenticated and retains OWNER role
    const primaryMe = await getCurrentMe(ownerPrimary);
    assert.equal(primaryMe.user?.id, ownerUserId);
    assert.equal(primaryMe.user?.role, "OWNER");
    assert.equal(primaryMe.user?.isActive, true);

    // Secondary session invalidated
    const secondaryMe = await getCurrentMe(ownerSecondary);
    assert.equal(secondaryMe.user ?? null, null);

    // Old password fails, new password works
    const oldRes = await callRest("POST", "/users/login", ["users", "login"], {
      body: { email: ownerEmail, password: ownerInitialPassword },
    });
    assert.equal(oldRes.status, 401);
    await loginViaRest(ownerEmail, ownerUpdatedPassword);
  });
});
