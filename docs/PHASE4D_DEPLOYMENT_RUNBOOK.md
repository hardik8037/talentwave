# Talentwave Digital — Phase 4D Production Architecture & Deployment Runbook

## 1. Split Hosting Architecture

| Component | Host | Domain | Runtime |
| --- | --- | --- | --- |
| Public Website | Hostinger Premium Static Hosting | `https://talentwavedigital.com` | Pre-rendered static `out/` HTML, CSS, JS, mirrored `/cms-media/`, `.htaccess` |
| Payload CMS + Admin | Hostinger KVM VPS (persistent Node.js) | `https://cms.talentwavedigital.com` | Next.js + Payload CMS (`cms/`) with PostgreSQL (`talentwave_payload`) |
| DNS / CDN / SSL | Cloudflare (configured separately) | Apex + `www` + `cms` | TLS termination, edge caching, optional purge on deploy |

The public site and CMS are strictly separate deployments:
- Public bundles contain zero CMS database URLs, zero Payload auth secrets, and zero admin endpoints.
- Published CMS media is mirrored into `public/cms-media/` during `build:prod` before `next build`, so `out/` is completely self-contained and never depends on CMS runtime uptime for static pages or images.

---

## 2. Environment Separation

### Public Website Build Environment (`.env.example`)
Only read-only CMS URLs and non-secret public origins belong here:
- `CMS_INTEGRATION_ENABLED=true`
- `CMS_ALLOW_STATIC_FALLBACK=false`
- `CMS_API_URL=https://cms.talentwavedigital.com/api`
- `CMS_TIMEOUT_MS=15000`
- `NEXT_PUBLIC_CMS_URL=https://cms.talentwavedigital.com`

Never define `PAYLOAD_SECRET`, `PAYLOAD_DATABASE_URL`, `DATABASE_URL`, or `NEXT_PUBLIC_*` credentials in the root public website environment.

### Payload CMS Server Environment (`cms/.env.example`)
Runs strictly on the VPS:
- `NODE_ENV=production`
- `PAYLOAD_DB_PUSH=false`
- `PAYLOAD_SECRET=<strong-32+-char-random-secret>`
- `PAYLOAD_DATABASE_URL=<postgresql-connection-string>`
- `NEXT_PUBLIC_CMS_URL=https://cms.talentwavedigital.com`
- `NEXT_PUBLIC_SITE_URL=https://talentwavedigital.com`
- `TRUSTED_PROXY_HOPS=1` (`2` if Cloudflare + VPS reverse proxy both append `X-Forwarded-For`)
- `TRUST_CLOUDFLARE_HEADERS=false` (set `"true"` only when VPS firewall/Authenticated Origin Pull guarantees ingress exclusively through Cloudflare)
- `R2_ENABLED=false` (deferred to Phase 4E)

Notice `resolveCorsOrigins()` in `cms/src/lib/env.ts` automatically excludes localhost/loopback origins when `NODE_ENV=production` and allows only `https://cms.talentwavedigital.com`, `https://talentwavedigital.com`, and `https://www.talentwavedigital.com`.

---

## 3. Deterministic 13-Step Build Pipeline

- **Offline / Fallback Dev Build:**
  ```bash
  npm run build:fallback
  ```
- **Strict Production CMS Build:**
  ```bash
  CMS_API_URL=https://cms.talentwavedigital.com/api \
  NEXT_PUBLIC_CMS_URL=https://cms.talentwavedigital.com \
  npm run build:prod
  ```

`scripts/build-static.ts` executes in strict order:
1. Validate environment variables and reject secret `NEXT_PUBLIC_*` variables.
2. Validate strict CMS integration configuration and inquiry endpoint.
3. Probe `${CMS_API_URL}/health` and fail fast if unreachable when `CMS_ALLOW_STATIC_FALLBACK=false`.
4. Fetch published services, blog posts, categories, and website settings.
5. Validate returned CMS data and confirm zero unpublished/draft entries.
6. Run `syncCmsMediaToPublic()` into `public/cms-media/`.
7. Verify mirrored media checksums on disk via `src/lib/cms/media-manifest.json`.
8. Back up any existing `out/` to `.out-rollback-backup/` and run `next build` (`output: "export"`).
9. Validate exported HTML routes, internal links, and mirrored media references.
10. Validate metadata, canonical URLs, and structured JSON-LD (`Organization`, `WebSite`, `Service`, `BlogPosting`, `FAQPage`, `BreadcrumbList`).
11. Validate `sitemap.xml` and `robots.txt`.
12. Scan exported HTML and JS bundles for secret leakage or legacy `/api/contact` references. (On any failure in Steps 8–12, restore `.out-rollback-backup/` back into `out/`.)
13. Write `build-report.json` and SHA-256 `build-manifest.json` outside `out/`.

---

## 4. Build / Deployment Separation & Zero-Downtime Release Architecture (Inactive Interface)

The build stage never accesses Hostinger or Cloudflare credentials. When a separately authorized deployment stage runs later:
1. Upload `out/` into a fresh staging release directory (e.g., `releases/<timestamp>/`) — never overwrite `public_html` in place before validation.
2. Verify uploaded files on Hostinger against `build-manifest.json` SHA-256 checksums and file sizes.
3. Atomically switch the active release symlink (`public_html -> releases/<timestamp>`) only after upload verification passes.
4. Run post-switch HTTP smoke tests (`/`, `/services`, `/services/google-ads`, `/blog`, `/contact`, `/sitemap.xml`, `/robots.txt`, `/404.html`).
5. Retain the previous N releases (`releases/<previous>`) on disk.
6. If any smoke test fails, atomically switch the symlink back to `releases/<previous>`.
7. Trigger Cloudflare cache purge for HTML, `/sitemap.xml`, and `/robots.txt` strictly after post-switch smoke tests pass.

---

## 5. Future CMS Publishing Workflow (Unactivated)

1. Authorized editor publishes or unpublishes content in Payload (`/admin`).
2. Future authenticated `afterChange` webhook (HMAC-SHA256 signed payload `{ collection, slug, action, timestamp }`) triggers the CI/build runner (not activated in Phase 4D).
3. CI/build runner executes `npm run build:prod`.
4. Build aborts on CMS/media/validation failure without replacing live artifacts.
5. Authorized deployment pipeline uploads validated `out/` and purges Cloudflare cache post-verification.

---

## 6. Contact Form Submission & Anti-Abuse Flow

1. Visitor submits `/contact` (`ContactFormSection`).
2. Browser sends cross-origin `POST` JSON directly to `${NEXT_PUBLIC_CMS_URL}/api/inquiries`.
3. Payload `Inquiries` enforces:
   - Required `name`, `message`, at least one of `phone` or `email`, optional `company`/`service`/`budget`/`subject`.
   - Server-side honeypot checks (`honeypot`, `website`, `_hp`).
   - Forced `status: "new"` and stripping of client-supplied `internalNotes`.
   - Proxy-aware rate limit (`5 submissions / 15 minutes` per HMAC-hashed client IP resolved from trusted proxy hop boundary, ignoring spoofed leftmost `X-Forwarded-For` prefixes and untrusted `CF-Connecting-IP` headers).
   - Immutable `AuditLogs` entry (`INQUIRY_SUBMIT`) without sensitive secrets.
