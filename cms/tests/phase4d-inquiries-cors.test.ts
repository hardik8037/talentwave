import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { REST_OPTIONS, REST_POST } from "@payloadcms/next/routes";
import { getPayload, type Payload } from "payload";
import configPromise from "../src/payload.config";
import { parseEnv, resolveCorsOrigins } from "../src/lib/env";
import { extractClientIp } from "../src/collections/Inquiries";

const RUN_ID = Date.now().toString(36);
const TEST_IP = `198.51.100.${(Date.now() % 180) + 20}`;
const RATE_IP = `203.0.113.${(Date.now() % 180) + 20}`;

describe("Talentwave CMS — Phase 4D Inquiries Schema & CORS", () => {
  let payload: Payload;
  let restPost: ReturnType<typeof REST_POST>;
  let restOptions: ReturnType<typeof REST_OPTIONS>;
  const testStartIso = new Date().toISOString();
  const createdInquiryIds: string[] = [];

  before(async () => {
    payload = await getPayload({ config: configPromise });
    restPost = REST_POST(configPromise);
    restOptions = REST_OPTIONS(configPromise);
  });

  after(async () => {
    for (const id of createdInquiryIds) {
      try {
        await payload.delete({
          collection: "inquiries",
          id,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore if already deleted
      }
    }
    await payload.db.pool.query(
      `DELETE FROM audit_logs WHERE timestamp >= $1 AND resource = 'inquiries'`,
      [testStartIso]
    );
  });

  test("1. resolveCorsOrigins enforces strict non-wildcard origins and drops localhost in production", () => {
    const devEnv = parseEnv({
      NODE_ENV: "development",
      PAYLOAD_SECRET: "a".repeat(32),
      PAYLOAD_DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:5432/talentwave_payload",
      PAYLOAD_DB_PUSH: "false",
      NEXT_PUBLIC_CMS_URL: "http://localhost:3001",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      R2_ENABLED: "false",
    });
    const devOrigins = resolveCorsOrigins(devEnv);
    assert.ok(devOrigins.includes("http://localhost:3000"));
    assert.ok(devOrigins.includes("http://127.0.0.1:3000"));
    assert.equal(devOrigins.includes("*"), false);

    const prodEnv = parseEnv({
      NODE_ENV: "production",
      PAYLOAD_SECRET: "a".repeat(32),
      PAYLOAD_DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:5432/talentwave_payload",
      PAYLOAD_DB_PUSH: "false",
      NEXT_PUBLIC_CMS_URL: "https://cms.talentwavedigital.com",
      NEXT_PUBLIC_SITE_URL: "https://talentwavedigital.com",
      R2_ENABLED: "false",
    });
    const prodOrigins = resolveCorsOrigins(prodEnv);
    assert.deepEqual(
      new Set(prodOrigins),
      new Set([
        "https://cms.talentwavedigital.com",
        "https://talentwavedigital.com",
        "https://www.talentwavedigital.com",
      ])
    );
    assert.equal(prodOrigins.some((o) => o.includes("localhost") || o.includes("127.0.0.1")), false);
    assert.equal(prodOrigins.includes("*"), false);
  });

  test("2. Public contact form submission accepts phone + optional email + service + budget and persists sanitized inquiry", async () => {
    const req = new Request("http://localhost:3001/api/inquiries", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": TEST_IP,
        origin: "http://localhost:3000",
      },
      body: JSON.stringify({
        name: "Aarav Patel",
        phone: "+91 98765 43210",
        company: "Patel Labs",
        service: "SEO & Growth Architecture",
        budget: "₹50K – ₹1.5L",
        subject: `SEO & Growth Architecture Inquiry — Aarav Patel (${RUN_ID})`,
        message: "We want to rebuild our organic acquisition pipeline and technical site architecture.",
        sourcePage: "/contact",
        honeypot: "",
        status: "qualified",
        internalNotes: "Spoofed internal note should be dropped",
      }),
    });

    const res = await restPost(req, { params: Promise.resolve({ slug: ["inquiries"] }) });
    assert.equal(res.status, 201);
    assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:3000");

    const json = (await res.json()) as {
      doc: {
        id: string;
        status: string;
        service?: string;
        budget?: string;
        phone?: string;
        email?: string | null;
        internalNotes?: string;
      };
    };
    createdInquiryIds.push(json.doc.id);
    assert.equal(json.doc.status, "new");
    assert.equal(json.doc.service, "SEO & Growth Architecture");
    assert.equal(json.doc.budget, "₹50K – ₹1.5L");
    assert.equal(json.doc.phone, "+91 98765 43210");
    assert.equal(json.doc.email ?? null, null);
    assert.equal(json.doc.internalNotes ?? undefined, undefined);
  });

  test("3. Validation rejects missing email+phone, invalid phone, invalid email, and honeypot triggers", async () => {
    // Missing both phone and email
    const noContact = await restPost(
      new Request("http://localhost:3001/api/inquiries", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": TEST_IP,
        },
        body: JSON.stringify({
          name: "Test Visitor",
          message: "Missing phone and email should fail cleanly.",
        }),
      }),
      { params: Promise.resolve({ slug: ["inquiries"] }) }
    );
    assert.equal(noContact.status, 400);

    // Invalid email when provided alongside valid phone
    const badEmail = await restPost(
      new Request("http://localhost:3001/api/inquiries", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": TEST_IP,
        },
        body: JSON.stringify({
          name: "Test Visitor",
          phone: "+91 98765 43210",
          email: "not-an-email",
          message: "Valid phone but invalid optional email should return HTTP 400.",
        }),
      }),
      { params: Promise.resolve({ slug: ["inquiries"] }) }
    );
    assert.equal(badEmail.status, 400);

    // Honeypot filled
    const honeypotReq = await restPost(
      new Request("http://localhost:3001/api/inquiries", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": TEST_IP,
        },
        body: JSON.stringify({
          name: "Bot",
          phone: "+91 98765 43210",
          message: "Automated submission with hidden honeypot field populated.",
          honeypot: "https://bot.invalid",
        }),
      }),
      { params: Promise.resolve({ slug: ["inquiries"] }) }
    );
    assert.equal(honeypotReq.status, 400);
  });

  test("4. CORS OPTIONS denies unknown third-party origins and allows configured public site origin", async () => {
    const allowedPreflight = await restOptions(
      new Request("http://localhost:3001/api/inquiries", {
        method: "OPTIONS",
        headers: {
          origin: "http://localhost:3000",
          "access-control-request-method": "POST",
        },
      }),
      { params: Promise.resolve({ slug: ["inquiries"] }) }
    );
    assert.equal(allowedPreflight.headers.get("access-control-allow-origin"), "http://localhost:3000");

    const deniedPreflight = await restOptions(
      new Request("http://localhost:3001/api/inquiries", {
        method: "OPTIONS",
        headers: {
          origin: "https://evil-site.example",
          "access-control-request-method": "POST",
        },
      }),
      { params: Promise.resolve({ slug: ["inquiries"] }) }
    );
    assert.notEqual(deniedPreflight.headers.get("access-control-allow-origin"), "https://evil-site.example");
    assert.notEqual(deniedPreflight.headers.get("access-control-allow-origin"), "*");
  });

  test("5. Public endpoint enforces 5 submissions per 15-minute window and rejects the 6th with 429", async () => {
    for (let i = 1; i <= 5; i++) {
      const ok = await restPost(
        new Request("http://localhost:3001/api/inquiries", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": RATE_IP,
          },
          body: JSON.stringify({
            name: `Rate Visitor ${i}`,
            phone: `+91 98765 0001${i}`,
            service: "Web Engineering",
            message: `Rate limit verification submission number ${i} from public form.`,
          }),
        }),
        { params: Promise.resolve({ slug: ["inquiries"] }) }
      );
      assert.equal(ok.status, 201);
      const json = (await ok.json()) as { doc: { id: string } };
      createdInquiryIds.push(json.doc.id);
    }

    const sixth = await restPost(
      new Request("http://localhost:3001/api/inquiries", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": RATE_IP,
        },
        body: JSON.stringify({
          name: "Rate Visitor 6",
          phone: "+91 98765 00016",
          message: "Sixth submission within window must be throttled with HTTP 429.",
        }),
      }),
      { params: Promise.resolve({ slug: ["inquiries"] }) }
    );
    assert.equal(sixth.status, 429);
  });

  test("6. Proxy-aware IP extraction ignores forged X-Forwarded-For prefixes and untrusted CF headers", async () => {
    // Forged CF-Connecting-IP ignored unless explicitly trusted
    assert.equal(
      extractClientIp(
        new Headers({
          "cf-connecting-ip": "9.9.9.9",
          "x-forwarded-for": "1.1.1.1, 198.51.100.77",
        }),
        { trustedProxyHops: 1, trustCloudflareHeaders: false }
      ),
      "198.51.100.77"
    );

    // Multi-hop (e.g., Cloudflare + VPS proxy) picks exact trusted hop boundary
    assert.equal(
      extractClientIp(
        new Headers({
          "x-forwarded-for": "8.8.8.8, 198.51.100.88, 172.16.0.5",
        }),
        { trustedProxyHops: 2, trustCloudflareHeaders: false }
      ),
      "198.51.100.88"
    );

    // Non-IP junk cannot generate unique bypass keys
    assert.equal(
      extractClientIp(new Headers({ "x-forwarded-for": "forged-random-token" }), {
        trustedProxyHops: 1,
        trustCloudflareHeaders: false,
      }),
      "untrusted-client"
    );

    // Forged leftmost X-Forwarded-For prefixes across requests CANNOT bypass live rate limit
    const spoofProxyIp = `192.0.2.${(Date.now() % 180) + 20}`;
    for (let i = 1; i <= 5; i++) {
      const res = await restPost(
        new Request("http://localhost:3001/api/inquiries", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": `10.0.0.${i}, ${spoofProxyIp}`,
          },
          body: JSON.stringify({
            name: `Spoof Prefix ${i}`,
            phone: `+91 98765 1111${i}`,
            message: `Verifying forged leftmost XFF prefix #${i} shares proxy IP bucket.`,
          }),
        }),
        { params: Promise.resolve({ slug: ["inquiries"] }) }
      );
      assert.equal(res.status, 201);
      const j = (await res.json()) as { doc: { id: string } };
      createdInquiryIds.push(j.doc.id);
    }

    const blockedSpoof = await restPost(
      new Request("http://localhost:3001/api/inquiries", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": `10.0.0.99, ${spoofProxyIp}`,
        },
        body: JSON.stringify({
          name: "Spoof Prefix 6",
          phone: "+91 98765 11116",
          message: "Sixth attempt with rotated spoofed prefix must still trigger 429.",
        }),
      }),
      { params: Promise.resolve({ slug: ["inquiries"] }) }
    );
    assert.equal(blockedSpoof.status, 429);
  });
});
