# Talentwave Digital — Phase 6 Production Cutover Checklist & Readiness Assessment

> **Safety Gate:** Phase 6 is strictly preparation and validation. **Zero** production Neon migrations, production CMS writes, Cloudflare WAF publishes, DNS edits, sitemap submissions, or Hostinger uploads have been executed. Every production step below requires explicit owner approval.

Status Legend: `PASS` · `FAIL` · `BLOCKED` · `MANUAL ACTION REQUIRED`

---

## 1. Migration Review & History Reconciliation

**Overall Migration Safety Status:** `PASS` (SQL verified additive; fresh backup branch prerequisite explicitly declined by owner)

### Applied vs. Pending Migrations

| Batch | Migration Name | Local Postgres (`talentwave_payload`) | Production Neon (`ep-dark-fog-biuboiwa.../neondb`) | SQL Safety Profile |
| --- | --- | --- | --- | --- |
| 1 | `20261129_214007_phase2_core_cms` | Applied | Applied | Baseline |
| 2 | `20261130_065510_phase3_schema_preparation` | Applied | Applied | Applied |
| 3 | `20261130_212010_phase4c_blog_author_faq_media_alt` | Applied | Applied | Applied |
| 4 | `20261130_213747_phase4d_inquiries_service_budget_optional_email` | Applied | Applied | Applied |
| 5 | `20261202_090242_phase5_website_pages_expansion` | Applied | Applied | Applied |
| 6 | `20261204_211434` | Applied | Applied | Applied |
| 7 | `20261205_103623_phase6_page_builder_aeo_navigation` | Applied | **Pending** | Strictly additive (`CREATE TYPE`, `CREATE TABLE`, `ALTER TABLE ADD COLUMN/CONSTRAINT`, `CREATE INDEX`); zero `DROP`/`TRUNCATE` in `up()`. |
| 8 | `20261210_132950_phase5_webhook_audit_logs` | Applied | **Pending** | Strictly additive (`ALTER TYPE enum_audit_logs_action ADD VALUE ...`, `ALTER TABLE audit_logs ADD COLUMN metadata jsonb DEFAULT 'null'::jsonb`). |
| 9 | `20261210_150119_portfolio_additional_services` | Applied | **Pending** | Strictly additive (`ALTER TYPE enum_portfolio_projects_services_delivered ADD VALUE ...`, version enum `ADD VALUE ...`, `ALTER COLUMN metadata DROP DEFAULT`). |

### Neon Production Row Snapshot (Read-Only Verified)
- Host: `ep-dark-fog-biuboiwa.c-5.ap-southeast-1.aws.neon.tech`, DB: `neondb`
- Existing records: `pages: 7`, `services: 11`, `blog_posts: 6`, `portfolio_projects: 11`, `media: 22`, `users: 1`, `inquiries: 5`.

### Transaction, Locking & Recovery Assessment
- **PostgreSQL Enum Transaction Rule (PG 12+):** Payload executes each migration in its own transaction and commits before subsequent migrations or runtime inserts reference new enum values (`PUBLISH_WEBHOOK_*`, `Meta Ads`, `Social Media Management`, `Shopify Development`). Verified end-to-end on local PostgreSQL.
- **Locking & Downtime Risk:** Brief metadata locks during `ALTER TABLE` / `ALTER TYPE`; low row counts (`<= 22` rows) mean sub-second execution. Stop or quiesce CMS writes during the 10-second migration window to avoid lock contention with admin saves.
- **Rerunnability:** Payload records completed migrations in `payload_migrations`, skipping already-applied batches cleanly on rerun. Failed runs abort transactionally with zero partial state.
- **Recovery Strategy:** Do **not** rely on `down()` in production (`down()` drops newly created tables/enums and would erase new Phase 2/5/Portfolio data). See Section 2 for forward-recovery and Neon point-in-time recovery (PITR) options and caveats.
- **Migration 9 (`audit_logs.metadata DROP DEFAULT`) Verified Impact:**
  - Verified PostgreSQL column metadata after Batch `9`: `column_name = "metadata"`, `data_type = "jsonb"`, `is_nullable = "YES"`, `column_default = null`.
  - Migration `8` (`20261210_132950`) initially added `metadata` with SQL `DEFAULT 'null'::jsonb` due to a field-level `defaultValue: null` later removed during TypeScript typing cleanup; Migration `9` drops that column-level SQL default cleanly without rewriting or modifying existing rows (`368` existing local `audit_logs` rows intact, `290` with structured metadata JSONB).
  - Application inserts via `recordAuditLog()` (`cms/src/lib/audit/logger.ts`) explicitly pass `metadata: safeMetadata` (`Record<string, unknown> | null`), and nullable SQL inserts omitting `metadata` cleanly default to SQL `NULL`. Thus `DROP DEFAULT` causes zero compatibility or data-loss impact on existing records or future inserts.

---

## 2. Neon Recovery Strategy (Fresh Backup Prerequisite Declined)

**Status:** `PASS` — **Fresh backup creation explicitly declined by owner (prerequisite removed; zero backup branch or SQL dump created).**

- **Observed Existing Neon Endpoints (Read-Only):**
  - `.env.neon.local` → `ep-dark-fog-biuboiwa.c-5.ap-southeast-1.aws.neon.tech` (**Production**, Batches `1`–`6`, `11` portfolio projects, `7` pages).
  - `.env.neon.preflight.local` → `ep-noisy-band-bip9kn3v.c-5.ap-southeast-1.aws.neon.tech` (**Stale:** Batches `1`–`5`, missing `portfolio_projects`).
  - `.env.neon.production-backup.local` → `ep-fancy-sea-bif6x3hb.c-5.ap-southeast-1.aws.neon.tech` (**Stale:** Batches `1`–`4`, missing Batches `5` and `6`).
  - *Warning:* Do **not** treat either stale secondary endpoint (`ep-noisy-band-bip9kn3v` or `ep-fancy-sea-bif6x3hb`) as a current production recovery point.

### Documented Recovery Options (Without Guarantee)

Because no pre-cutover backup branch or SQL dump will be created prior to cutover, recovery relies on the following two mechanisms—neither of which is guaranteed across all failure modes:

1. **Forward-Recovery (Primary Option):**
   - Batches `7`, `8`, and `9` are strictly additive (`CREATE TYPE`, `CREATE TABLE`, `ALTER TABLE ADD COLUMN/CONSTRAINT`, `CREATE INDEX`, `ALTER TYPE ... ADD VALUE`) and do not drop or overwrite existing production tables or records.
   - Because Payload runs each migration inside a PostgreSQL transaction, a DDL error rolls back that migration atomically, leaving prior schema/data intact while a corrective forward patch is prepared.
   - If post-migration seeding (`migrate:portfolio`) or CMS edits introduce erroneous records, remove or patch only the newly affected records by `id` or deploy a corrective forward migration.
   - *Limitations / No Guarantee:* Forward recovery cannot restore rows deleted or overwritten outside a failed transaction, nor recover from destructive manual SQL operations.
2. **Neon Point-in-Time Recovery / Instant Restore (Fallback Option):**
   - Neon retains Write-Ahead Log (WAL) history allowing a branch to be restored to a prior UTC timestamp (`Neon Console → Branches → Restore`) prior to the migration window.
   - Record exact UTC cutover start timestamp (`PRE_MIGRATION_UTC`) before running Batch `7`.
   - *Limitations / No Guarantee:* Availability, maximum lookback window (typically limited by Neon project plan retention—e.g., 24h on Free plans or configured retention window on paid plans), compute interruption during restore, and retention settings on `ep-dark-fog-biuboiwa` have **not** been modified or verified here and are **not guaranteed**.
3. **Never Run `migrate:down` in Production:**
   - Do not execute Drizzle/Payload down migrations against production (`down()` contains `DROP TABLE ... CASCADE` / `DROP TYPE`). Always patch forward or attempt Neon PITR within retention limits.

---

## 3. Environment Variable Audit (Names Only — Zero Secrets Printed)

**Status:** `PASS` (local templates & code contracts valid) with `MANUAL ACTION REQUIRED` on VPS/GitHub live values.

| Component | Variable | Required Production Value / Rule | Local Code Status | Cutover Status |
| --- | --- | --- | --- | --- |
| CMS (`cms/`) | `NODE_ENV` | `"production"` | Validated via Zod (`cms/src/lib/env.ts`) | `MANUAL ACTION REQUIRED` (Verify VPS `.env`) |
| CMS (`cms/`) | `PAYLOAD_DB_PUSH` | Must be `"false"` (`env.ts` rejects `"true"` in prod) | Enforced in code | `PASS` |
| CMS (`cms/`) | `PAYLOAD_DATABASE_URL` | Neon production URI (`sslmode=verify-full` / `require`) | Validated (`postgres://` or `postgresql://`) | `MANUAL ACTION REQUIRED` |
| CMS (`cms/`) | `PAYLOAD_SECRET` | `>= 32` chars, non-placeholder | Enforced (`parseEnv`) | `MANUAL ACTION REQUIRED` |
| CMS (`cms/`) | `NEXT_PUBLIC_CMS_URL` / `NEXT_PUBLIC_SITE_URL` | `https://cms.talentwavedigital.com` / `https://talentwavedigital.com` | CORS excludes localhost in prod | `MANUAL ACTION REQUIRED` |
| CMS (`cms/`) | `R2_ENABLED` + `R2_*` | Either all 5 `R2_*` keys set when `"true"`, or `"false"` | **Local note:** `cms/.env` had `R2_ENABLED="true"` while credentials lived separately in `.env.r2.local` | `MANUAL ACTION REQUIRED` (Verify merged in VPS prod `.env`) |
| CMS (`cms/`) | `GITHUB_DEPLOY_DISPATCH_ENABLED` | `"false"` during cutover (auto-publish off) | Defaults `"false"` | `PASS` |
| Main Site | `CMS_INTEGRATION_ENABLED` / `CMS_ALLOW_STATIC_FALLBACK` | `"true"` / `"false"` (set in `publish-static-site.yml`) | Enforced in `build-static.ts` | `PASS` |
| Main Site | `CMS_API_URL` / `NEXT_PUBLIC_CMS_URL` | `https://cms.talentwavedigital.com/api` / `https://cms.talentwavedigital.com` | From GitHub Secrets | `MANUAL ACTION REQUIRED` |
| Portfolio | `NEXT_PUBLIC_PORTFOLIO_SITE_URL` / `NEXT_PUBLIC_MAIN_SITE_URL` | `https://work.talentwavedigital.com` / `https://talentwavedigital.com` | Hardset in `publish-portfolio.yml` | `PASS` |
| Portfolio | `CMS_API_URL` / `NEXT_PUBLIC_CMS_URL` | Normalized to origin in `portfolio/src/lib/cms/config.ts` | From GitHub Secrets | `MANUAL ACTION REQUIRED` |

---

## 4. Cloudflare R2 & Media Mirroring Validation (Read-Only)

**Status:** `PASS` (bucket, public CDN, and main-site R2 CDN mirroring all verified)

- **Live Bucket Check (Read-Only):** Bucket `talentwave-media` (`08917692285dc3e786cc8f024bcb594c.r2.cloudflarestorage.com`) contains `70` objects (`IsTruncated: false`).
- **Live Public CDN Check (`https://media.talentwavedigital.com`):** All `13` portfolio/agency R2 URLs in production Neon returned **`HTTP 200 OK`**. Production `https://cms.talentwavedigital.com/api/health` returned **`HTTP 200 OK`**.
- **Portfolio Media Mirroring (`portfolio/src/lib/cms/media-mirror.ts`):** `resolveMediaDownloadUrl()` accepts `cmsOrigin` and `https://` URLs (`https://media.talentwavedigital.com/media/...`) cleanly. The 5 new clients intentionally omit `projectLogo` / `featuredImage` (`null`) and render brand initials (`MS`, `GF`, `AB`, `NO`, `CR`).
- **Main Website Media Mirroring (`src/lib/cms/media-mirror.ts`):** Updated `resolveValidatedDownloadUrl()` with an explicit HTTPS CDN allowlist (`DEFAULT_ALLOWED_MEDIA_CDN_ORIGINS = ["https://media.talentwavedigital.com"]`) alongside `cmsOrigin` and `/api/media/*` URLs while rejecting insecure `http://` CDN links, protocol-relative URLs, and arbitrary external hosts (verified in `tests/phase4c-seo-media-integration.test.ts` Test 5).

---

## 5. GitHub Deployment Workflow & Target Readiness Audit

**Status:** `PASS` in repository code · `MANUAL ACTION REQUIRED` for remote GitHub Secrets/Variables & Hostinger document root (`gh` CLI absent locally)

- **Main Site ([.github/workflows/publish-static-site.yml](file:///Users/hardik/Documents/talentwave/.github/workflows/publish-static-site.yml)):**
  - `repository_dispatch`: `types: [cms_publish]` only; gated by `vars.ENABLE_AUTO_PUBLISH == 'true'`.
  - `deploy-production`: requires `github.ref == 'refs/heads/main'` AND `github.event_name == 'workflow_dispatch'` AND `inputs.deploy_target == 'production'` — both `push` to `main` (runs `build-and-validate` CI only) and `repository_dispatch` **never** deploy to `public_html`.
  - Guards: `scripts/deploy-production-guard.ts` enforces exact `/home/u787851678/domains/talentwavedigital.com/public_html`, SSH host-key pinning (`SHA256:CnxlXgFMF7SAg+lgm9pPtqwe5tfdmPCaF3F1b1wa62U`, `StrictHostKeyChecking=yes`), excludes `/preview/`, `/wordpress-old/`, `/.private/`, `/.tmb/`, and never runs `rsync --delete`.
  - Note: `deploy-isolated-staging` omits the explicit fingerprint loop used in `deploy-production` (uses `ssh-keyscan` + staging-only path isolation).
- **Portfolio ([.github/workflows/publish-portfolio.yml](file:///Users/hardik/Documents/talentwave/.github/workflows/publish-portfolio.yml)):**
  - `repository_dispatch`: `types: [portfolio_publish]` only (`cms_publish` absent).
  - `workflow_dispatch`: defaults to `"build-only"`.
  - `deploy-portfolio`: requires `vars.ENABLE_PORTFOLIO_DEPLOY == 'true'`, `github.ref == 'refs/heads/main'`, and `((workflow_dispatch && deploy_target == 'deploy-portfolio') || (repository_dispatch && ENABLE_AUTO_PUBLISH == 'true'))` — `push` to `main` runs `build-and-validate-portfolio` CI only and **never** deploys.
  - Guards: `scripts/deploy-portfolio-guard.ts` rejects empty/relative paths, `public_html`, `staging`, `cms`, `wordpress`, and Hostinger markers; verifies pinned SSH fingerprint and omits `rsync --delete`.
- **Exact Manual Checks Required Before Cutover (Do Not Print Values):**
  1. **GitHub Repository Variables (`Settings → Secrets and variables → Actions → Variables`):**
     - Confirm `ENABLE_AUTO_PUBLISH` is unset or `"false"` (keep automatic publishing disabled).
     - Confirm `ENABLE_HOSTINGER_DEPLOY` is `"false"` unless isolated staging deployment is intended.
     - Confirm `ENABLE_PORTFOLIO_DEPLOY` stays `"false"` until step 4 below is verified, then set `"true"` only for authorized portfolio deployment.
     - Confirm `HOSTINGER_STAGING_TARGET` (if used) resolves strictly to `domains/talentwavedigital.com/nextjs-staging-preview`.
  2. **GitHub Repository Secrets (`Settings → Secrets and variables → Actions → Secrets`):**
     - Verify non-empty presence of: `CMS_API_URL`, `NEXT_PUBLIC_CMS_URL`, `HOSTINGER_SSH_HOST`, `HOSTINGER_SSH_USER`, `HOSTINGER_SSH_PORT`, `HOSTINGER_SSH_KEY`, and `HOSTINGER_PORTFOLIO_TARGET`.
  3. **GitHub Branch Protection (`Settings → Branches`):**
     - Verify `main` requires pull request review & passing CI checks (`Require a pull request before merging`, disallow force-pushes) and note that production deployments are gated strictly to explicit `workflow_dispatch` runs.
  4. **Hostinger `work.talentwavedigital.com` Document Root Verification (hPanel / Read-Only SSH):**
     - Provision `work.talentwavedigital.com` in Hostinger hPanel with an **isolated** document root under `/home/u787851678/domains/...` completely disjoint from `/home/u787851678/domains/talentwavedigital.com/public_html` (`scripts/deploy-portfolio-guard.ts` fails closed on subdirectories of main `public_html`, staging, cms, or wordpress paths).
     - Verify over read-only SSH: directory exists, is not a symlink (`realpath` matches `HOSTINGER_PORTFOLIO_TARGET`), is writable by SSH user, contains zero `wp-config.php`/`wp-admin`/`payload.config.*` markers, and leaves `public_html` (`wordpress-old`, `.private`, `.tmb`) untouched.

---

## 6. Safe Stale Static HTML Cleanup

**Status:** `PASS` (implemented, unit-tested across 5 tests, and dry-run verified on distinct two-manifest input)

- **Tooling:** [scripts/stale-static-cleanup.ts](file:///Users/hardik/Documents/talentwave/scripts/stale-static-cleanup.ts) + [tests/phase9-stale-static-cleanup.test.ts](file:///Users/hardik/Documents/talentwave/tests/phase9-stale-static-cleanup.test.ts)
- **Safety Guarantees:**
  - Diffs `previousManifest` (deployed `build-manifest.json`) vs. `nextManifest` (new `build-manifest.json`).
  - Missing previous manifest returns `status: "skipped-missing-manifest"` with zero deletions.
  - Identifies **only** stale safe `.html` files matching `^[a-zA-Z0-9][a-zA-Z0-9._/-]*\.html$` (including nested routes like `blog/<slug>.html` or `campaigns/2026/offer/index.html`) while handling Next.js dynamic chunk paths (`_next/static/chunks/app/[slug]/...`) cleanly.
  - Rejects path traversal (`..`, leading `/`, `\`, unsafe shell chars) via `StaleCleanupValidationError`.
  - Explicitly protects `wordpress-old`, `.private`, `.tmb`, `preview`, `cms`, `wp-*`, `_next`, `.well-known`, `.htaccess`, `.env*`, `index.html`, `404.html`, `robots.txt`, `sitemap.xml`, `llms.txt`, and all non-`.html` assets.
  - Verified distinct two-manifest CLI dry-run: identified stale `blog/retired-post.html` & `phase6-retired-promo.html`, quarantined `wordpress-old/legacy-page.html` & `.private/secret.html` in `rejectedProtectedFiles`, and skipped non-HTML `cms-media/deleted-img.webp` cleanly.

---

## 7. Cloudflare WAF Preparation (Do Not Activate Yet)

**Status:** `MANUAL ACTION REQUIRED` (reviewed for Cloudflare Wirefilter syntax across Free/Pro/Business tiers; zero rules published)

Relying solely on HTTP `User-Agent` headers is spoofable; pair `cf.client.bot` (Cloudflare Verified Bot cryptography/rDNS/published IP verification) and Cloudflare **AI Crawl Control** with strict `GET`/`HEAD` & non-`/api/` scoping. All 4 Custom Rules below avoid Enterprise-only `matches` regex operators (using `contains` / `in` for **100% Free/Pro compatibility**, consuming 4 of 5 Free Custom Rule slots), paired with 1 dedicated Rate Limiting Rule for `cms.talentwavedigital.com`:

### Custom Rules (`Security → WAF → Custom rules`)

| Priority | Category | Wirefilter Expression (Free/Pro/Business/Enterprise Compatible) | Action | Notes & False-Positive Controls |
| --- | --- | --- | --- | --- |
| `1` | **Verified Search & Citation Bots (Public Discovery)** | `(cf.client.bot) and (http.host in {"talentwavedigital.com" "www.talentwavedigital.com" "work.talentwavedigital.com"}) and (http.request.method in {"GET" "HEAD"}) and (not starts_with(http.request.uri.path, "/api/")) and (lower(http.user_agent) contains "googlebot" or lower(http.user_agent) contains "bingbot" or lower(http.user_agent) contains "applebot" or lower(http.user_agent) contains "oai-searchbot" or lower(http.user_agent) contains "perplexitybot" or lower(http.user_agent) contains "claude-searchbot")` | `Skip` (`Super Bot Fight Mode` / `All remaining custom rules`; keep DDoS & Core Managed WAF) | Explicit parenthesization prevents `and`/`or` ambiguity; `cf.client.bot` prevents UA spoofing; scoped strictly to non-`/api/` `GET`/`HEAD`. |
| `2` | **Verified AI User-Fetch Agents** | `(cf.client.bot) and (http.host in {"talentwavedigital.com" "work.talentwavedigital.com"}) and (http.request.method in {"GET" "HEAD"}) and (not starts_with(http.request.uri.path, "/api/")) and (lower(http.user_agent) contains "chatgpt-user" or lower(http.user_agent) contains "claude-user")` | `Skip` (`Super Bot Fight Mode` / `Managed Challenge`) | Supports live user-triggered link fetches from ChatGPT / Claude while keeping `/api/*` and `cms.talentwavedigital.com` excluded. |
| `3` | **AI Model-Training Crawlers** | `(http.host in {"talentwavedigital.com" "www.talentwavedigital.com" "work.talentwavedigital.com"}) and (lower(http.user_agent) contains "gptbot" or lower(http.user_agent) contains "claudebot" or lower(http.user_agent) contains "ccbot" or lower(http.user_agent) contains "google-extended" or lower(http.user_agent) contains "bytespider")` | `Block` (or configure Cloudflare AI Crawl Control → Training = `Block`) | `claudebot` does not match `claude-searchbot`/`claude-user`; `gptbot` does not match `chatgpt-user`/`oai-searchbot`. |
| `4` | **Unverified / Spoofed Crawler Claims** | `(not cf.client.bot) and (lower(http.user_agent) contains "googlebot" or lower(http.user_agent) contains "bingbot" or lower(http.user_agent) contains "oai-searchbot" or lower(http.user_agent) contains "chatgpt-user" or lower(http.user_agent) contains "claude-searchbot" or lower(http.user_agent) contains "claude-user" or lower(http.user_agent) contains "perplexitybot")` | `Log` (48h validation) → then `Managed Challenge` | Uses `contains` (Free-plan compatible, replacing Enterprise-only `matches`). Start in `Log` mode 48h to confirm zero false positives if a newest AI crawler IP is still onboarding into `cf.client.bot`. |

### Rate Limiting Rule (`Security → WAF → Rate limiting rules`)

| Name | Expression | Action & Threshold | Notes |
| --- | --- | --- | --- |
| **CMS Auth & Inquiry Abuse Guard** | `(http.host eq "cms.talentwavedigital.com") and (http.request.method eq "POST") and (starts_with(http.request.uri.path, "/api/inquiries") or starts_with(http.request.uri.path, "/api/users/login"))` | `Block` (`60s`) when > `15 req / 60s` per IP | Edge backstop complementing Payload's server-side per-IP inquiry rate limiter (`5 / 15m`) without weakening public discovery rules. |

**Testing Commands (Post-Activation):**
```bash
# Confirm public files return 200 without challenge interstitials:
curl -sSI https://talentwavedigital.com/robots.txt
curl -sSI https://talentwavedigital.com/sitemap.xml
curl -sSI https://talentwavedigital.com/llms.txt
curl -sSI https://work.talentwavedigital.com/robots.txt
curl -sSI https://work.talentwavedigital.com/llms.txt
# Check Cloudflare Security → Events for zero false-positive Managed Challenge/403 on Verified Bots
# Confirm unverified UA spoofing triggers challenge:
curl -sSI -A "OAI-SearchBot" https://talentwavedigital.com/
```

---

## 8. Search Engine Webmaster Preparation (Do Not Modify DNS or Submit Yet)

**Status:** `MANUAL ACTION REQUIRED`

### Google Search Console (GSC)
1. **Domain Verification:** Open GSC → Add property → **Domain** (`talentwavedigital.com`) → copy TXT record → add `@` TXT record in Cloudflare DNS (TTL Auto, DNS-only) → click **Verify**. (Also add URL-prefix `https://work.talentwavedigital.com/` if separate subdomain reporting is desired; Domain property covers both.)
2. **Sitemap Submission:** Once Phase 6 cutover deployment completes and URLs return `HTTP 200`:
   - Submit `https://talentwavedigital.com/sitemap.xml`
   - Submit `https://work.talentwavedigital.com/sitemap.xml`
3. **Monitoring Checks:**
   - **Pages Report:** Confirm `/`, `/about`, `/services/*`, `/blog/*`, `/contact`, and published dynamic pages index cleanly; confirm `/hero-concepts` shows excluded by `noindex` / `robots.txt`.
   - **URL Inspection → Test Live URL:** Verify SSR/static HTML renders full headings, canonical link, and JSON-LD without requiring JS execution.
   - **Enhancements & Core Web Vitals:** Monitor `Organization`, `BreadcrumbList`, `FAQ` (where visible), and mobile CLS/LCP.

### Bing Webmaster Tools
1. **Verification:** Sign in to Bing Webmaster Tools → Import from verified Google Search Console property OR add DNS CNAME/TXT record in Cloudflare DNS for `talentwavedigital.com` and `work.talentwavedigital.com`.
2. **Sitemap Submission:** Submit `https://talentwavedigital.com/sitemap.xml` and `https://work.talentwavedigital.com/sitemap.xml`.
3. **Diagnostics & Copilot Grounding:** Review **Site Scan**, **URL Inspection**, **Crawl Errors**, and **SEO Reports** post-launch to confirm clean 200 status and zero blocked CSS/JS/JSON-LD assets.

---

## 9. Controlled Production Cutover Sequence (13 Steps)

*(Not executed. Requires explicit approval per stage.)*

1. **Final Readiness Checks (`Local / CI`)**
   - *Action:* Confirm `git status` clean on `main` (after PR review/merge), GitHub Secrets & Variables confirmed, `.htaccess` / guard scripts intact.
   - *Preconditions:* Approved PR merged cleanly.
   - *Verification:* All local + CI typecheck, lint, test suites green; `git diff --check` passes.
   - *Failure / Recovery:* Halt before Neon or Hostinger steps; fix on feature branch.
2. **Pre-Migration Window & UTC Timestamp Record (`CMS / Neon — Backup Explicitly Declined`)**
   - *Action:* Confirm CMS admin editors are paused during the migration window and record exact `PRE_MIGRATION_UTC` timestamp (for optional Neon PITR reference if supported by active plan). Fresh backup branch / SQL dump is **explicitly declined by owner** and must not be executed.
   - *Preconditions:* Step 1 verified; owner acknowledgment on backup-declined policy.
   - *Verification:* `date -u` recorded and production CMS write traffic quiesced.
   - *Failure / Recovery:* Halt if unexpected production admin edits are active.
3. **Production Migration Execution (`CMS Server / Controlled Runner`)**
   - *Action:* Deploy updated `cms/` build (keeping `GITHUB_DEPLOY_DISPATCH_ENABLED="false"` and `PAYLOAD_DB_PUSH="false"`) and execute `PAYLOAD_DB_PUSH=false npm run migrate` once against Neon production.
   - *Preconditions:* Step 2 complete; no concurrent schema edits running.
   - *Verification:* `SELECT name, batch FROM payload_migrations ORDER BY id ASC;` shows batches `1`–`9` applied with zero errors.
   - *Failure / Recovery:* Do not run `migrate:down`. Evaluate atomic Postgres rollback log and patch forward in a corrective migration/release, or attempt Neon PITR to `PRE_MIGRATION_UTC` if available under the active Neon plan (not guaranteed).
4. **Production CMS Project Seeding (`CMS Server / Local Admin Script`)**
   - *Action:* Run `npm run migrate:portfolio:dry-run` against production CMS/Neon (verify `would-create: 5`, `skipped-existing: 11` with `hotel-vd-rooms` skipped), then execute `npm run migrate:portfolio -- --execute --confirm-execute`. (If dynamic core `Pages` should also be verified/seeded, audit `WebsiteSettings` & `Pages` read-only first.)
   - *Preconditions:* Step 3 succeeded (`portfolio_additional_services` applied).
   - *Verification:* Query `portfolio_projects`: `16` published rows (`MRP Shop`, `Ganga Fashions`, `ATV Bike India`, `Norbu.ai`, `Craftkriti` at `-4..0`, `Hotel VD Rooms` untouched at `1`).
   - *Failure / Recovery:* Delete/patch only newly inserted records by `id` via forward fix, or attempt Neon PITR if supported by active Neon plan (not guaranteed).
5. **CMS Health Verification (`cms.talentwavedigital.com`)**
   - *Action:* Verify `/api/health`, `/api/portfolio-projects?limit=25&depth=1` (16 published docs, zero drafts), `/api/pages`, `/api/services`, `/api/blog-posts`, and `/api/globals/website-settings` read cleanly.
   - *Preconditions:* Step 4 complete; updated CMS process running.
   - *Verification:* `curl -sf https://cms.talentwavedigital.com/api/health` + JSON count assertions (`16` portfolio items).
   - *Failure / Recovery:* Inspect CMS server logs, confirm env vars (`R2_*`, `PAYLOAD_SECRET`, `PAYLOAD_DATABASE_URL`), deploy forward fix or roll back CMS server code cleanly.
6. **Production Portfolio & Main Static Builds (`GitHub Actions: workflow_dispatch`)**
   - *Action:* Trigger `publish-portfolio.yml` with `deploy_target: build-only` (and `publish-static-site.yml` with `deploy_target: build-only`) pulling live from `https://cms.talentwavedigital.com`.
   - *Preconditions:* Step 5 healthy; `CMS_API_URL` and `NEXT_PUBLIC_CMS_URL` secrets configured.
   - *Verification:* Download uploaded artifacts (`talentwave-static-out`, `talentwave-portfolio-out`), inspect `build-report.json`, verify `publishedProjectsCount: 16`.
   - *Failure / Recovery:* Workflow aborts before Hostinger step; fix CMS data or build error without affecting live hosting.
7. **Static Artifact Validation (`Local / CI Artifact Check`)**
   - *Action:* Verify `index.html`, `404.html`, `sitemap.xml`, `robots.txt`, `llms.txt`, `.htaccess`, JSON-LD (`CollectionPage` + 16 `CreativeWork`s, main `@graph`), `hero-concepts.html` (`noindex`), zero localhost URLs, and 0 missing media files.
   - *Verification:* Artifact checks pass cleanly in CI logs and manual spot-check.
   - *Failure / Recovery:* Rebuild after correcting source/CMS; live Hostinger remains untouched.
8. **Stale HTML Cleanup Dry-Run Review (`Local / Staging`)**
   - *Action:* Compare previously deployed `build-manifest.json` against the new `build-manifest.json` with `npx tsx scripts/stale-static-cleanup.ts --prev <prev-manifest> --next <new-manifest> --plan-out stale-html-cleanup-plan.json`.
   - *Preconditions:* Both manifests present (if first deployment lacks previous manifest, skip cleanly).
   - *Verification:* Inspect `stale-html-cleanup-plan.json` — verify `wordpress-old`, `.private`, `.tmb`, `.htaccess`, `robots.txt`, `sitemap.xml`, `llms.txt` never appear in `staleHtmlFiles`.
   - *Failure / Recovery:* Abort cleanup if unexpected files appear; deploy without running cleanup.
9. **Hostinger Deployment (`GitHub Actions: explicit approval + workflow_dispatch`)**
   - *Action:* Ensure `work.talentwavedigital.com` Hostinger subdomain document root exists and `HOSTINGER_PORTFOLIO_TARGET` + `ENABLE_PORTFOLIO_DEPLOY=true` are set; run `publish-static-site.yml` (`deploy_target: production`) and `publish-portfolio.yml` (`deploy_target: deploy-portfolio`). Optionally prune reviewed `staleHtmlFiles` via allowlisted cleanup only after inspecting dry-run JSON.
   - *Preconditions:* Steps 1–8 passed; explicit user approval received.
   - *Verification:* Both workflows complete deploy + post-upload verification steps; `wordpress-old`, `.private`, `.tmb` verified intact on remote server.
   - *Failure / Recovery:* Roll back from retained staging rollback / prior static artifact; Hostinger non-destructive rsync keeps protected dirs intact.
10. **Live Website Verification (`https://talentwavedigital.com` & `https://work.talentwavedigital.com`)**
    - *Action:* Verify HTTP 200 across `/`, `/about`, `/services`, `/services/*`, `/blog/*`, `/contact`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/404.html` (`/hero-concepts` returns `noindex`), portfolio order `01 MRP Shop .. 06 Hotel VD Rooms`, filters (`Meta Ads`, `Shopify Development`), modal, and WhatsApp Brief Builder. Purge Cloudflare edge HTML cache if needed.
    - *Failure / Recovery:* Re-check `.htaccess` / Cloudflare cache purge or redeploy verified artifact.
11. **Cloudflare WAF Activation (`Cloudflare Dashboard`)**
    - *Action:* Enable Rules 1–5 from Section 7 (start Rule 4 in `Log` mode for 48 hours to confirm zero false positives before switching to `Managed Challenge`/`Block`).
    - *Verification:* `curl` tests and Cloudflare Security Events confirm verified bots receive `200`.
    - *Failure / Recovery:* Toggle custom WAF rule off in Cloudflare Dashboard (takes effect globally within seconds).
12. **Search Engine Submission (`GSC & Bing Webmaster Tools`)**
    - *Action:* Complete DNS TXT verification and submit both `sitemap.xml` URLs per Section 8.
    - *Verification:* Both webmaster consoles report `Success` on sitemap fetch.
13. **Post-Deployment Monitoring (`Ongoing Weekly/Monthly`)**
    - *Action:* Track GSC / Bing indexing coverage, Cloudflare Security Events for AI crawler status codes, Payload `Inquiries` + `AuditLogs`, and quarterly non-branded AEO/GEO benchmarks per `docs/AEO_GEO_VISIBILITY_STRATEGY.md`.

---

## 10. Local Validation Ledger (Latest Post-Edit Results)

| Target / Check | Command | Observed Result | Status |
| --- | --- | --- | --- |
| CMS Typecheck | `cd cms && R2_ENABLED=false npm run typecheck` | `0` errors | `PASS` |
| CMS ESLint | `cd cms && npm run lint` | `0` errors | `PASS` |
| CMS Test Suite | `cd cms && R2_ENABLED=false npm test` | `58/58` passed across `12` suites | `PASS` |
| Portfolio Typecheck | `cd portfolio && npm run typecheck` | `0` errors | `PASS` |
| Portfolio ESLint | `cd portfolio && npm run lint` | `0` errors (`6` pre-existing `@next/next/no-img-element` warnings) | `PASS` |
| Portfolio Test Suite | `cd portfolio && npm test` | `8/8` passed across `2` suites | `PASS` |
| Main Website Typecheck | `npm run typecheck` | `0` errors | `PASS` |
| Main Website ESLint | `npm run lint` | `0` errors, `0` warnings | `PASS` |
| Main Website & Cleanup Tests | `npm test` | `45/45` passed across `9` suites (includes `phase4c` R2 CDN mirror tests + `phase9` 5-test stale cleanup suite) | `PASS` |
| Main Strict Static Build | `CMS_INTEGRATION_ENABLED=true CMS_ALLOW_STATIC_FALLBACK=false CMS_API_URL=http://localhost:3001/api npx tsx scripts/build-static.ts` | `26` HTML files, `77` JSON-LD scripts, `886` links validated, `22` reused + `66` disk media verified | `PASS` |
| Portfolio Strict Static Build | `CMS_INTEGRATION_ENABLED=true CMS_ALLOW_STATIC_FALLBACK=false CMS_API_URL=http://localhost:3001/api npx tsx scripts/build-portfolio-static.ts` | `16` published projects, `13` reused media, `2` HTML files, `llms.txt`/`robots.txt`/`sitemap.xml` validated | `PASS` |
| Stale Cleanup CLI Dry-Run | `npx tsx scripts/stale-static-cleanup.ts --prev prev-distinct-manifest.json --next build-manifest.json` | `status: "ready"`, detected `2` stale HTML files, protected `wordpress-old` & `.private`, skipped non-HTML `.webp` | `PASS` |
| Diff Whitespace Hygiene | `git diff --check` | Exit `0` | `PASS` |

---

## 11. Explicit Production Approval Gates

1. **[GATE 1 — Backup Requirement Waived]** Owner explicitly declined creating a fresh Neon backup branch or SQL dump (`risk accepted`); recovery relies on forward-recovery or Neon PITR subject to active plan retention (not guaranteed).
2. **[GATE 2]** Owner approves running additive Neon migrations (`Batches 7, 8, 9`) + `migrate:portfolio --execute --confirm-execute` and deploying updated `cms/` code (`GITHUB_DEPLOY_DISPATCH_ENABLED="false"`).
3. **[GATE 3]** Owner confirms `work.talentwavedigital.com` Hostinger subdomain root exists, `HOSTINGER_PORTFOLIO_TARGET` & GitHub Secrets/Variables are set, and approves running Hostinger deployment workflows (`publish-static-site.yml` + `publish-portfolio.yml`).
4. **[GATE 4]** Owner approves activating Cloudflare WAF bot rules, GSC/Bing DNS verification & sitemap submissions, and (only if later desired) enabling `ENABLE_AUTO_PUBLISH`.
