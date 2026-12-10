# Phase 5 Operations, Cloudflare WAF, Crawler Access & Monitoring Runbook

## 1. Publishing Webhook Audit Logging (`AuditLogs`)

Payload CMS records immutable structured audit entries in `audit-logs` (`cms/src/collections/AuditLogs.ts`) for every publish-state webhook evaluation in `cms/src/lib/publishing/dispatch.ts` (`executePublishDispatchWithAudit`):

- **Tracked `action` enum values:**
  - `PUBLISH_WEBHOOK_DISPATCHED` — GitHub `repository_dispatch` accepted (`2xx`, typically `HTTP 204`).
  - `PUBLISH_WEBHOOK_FAILED` — Non-2xx GitHub API response (records `httpStatus` and safe error summary) or network/timeout exception.
  - `PUBLISH_WEBHOOK_DISABLED` — `GITHUB_DEPLOY_DISPATCH_ENABLED` is `"false"` (default safe posture).
  - `PUBLISH_WEBHOOK_UNCONFIGURED` — Dispatch flag is enabled, but `GITHUB_DEPLOY_REPO` is invalid or `GITHUB_DEPLOY_PAT` is missing.
- **Structured `metadata` JSON fields persisted (never stores `GITHUB_DEPLOY_PAT` or auth headers):**
  - `category`: `"publish_webhook"`
  - `eventType`: `"cms_publish"` or `"portfolio_publish"`
  - `outcome`: `"dispatched" | "failed" | "disabled" | "unconfigured"`
  - `dispatched`: `boolean`
  - `httpStatus`: `number | null`
  - `triggerAction`: `"publish" | "update" | "unpublish" | "delete"`
  - `resource`: CMS collection/global slug
  - `slug`: document slug (`string | null`)
  - `targetRepo`: validated `owner/repo` string or `null`
  - `errorMessage`: sanitized diagnostic string or `null`

### Viewing Audit Logs
Authorized editors/owners with `auditLogs.view` permission can inspect and filter all `PUBLISH_WEBHOOK_*` entries inside Payload Admin (`/admin/collections/audit-logs`). Entries are immutable (`create: () => false`, `update: () => false`, `delete: () => false` via API).

---

## 2. Published-Content Deletion & Static Rebuild Integrity

### CMS Deletion Hook Behavior
- `Pages`, `Services`, `BlogPosts`, and `PortfolioProjects` attach `createPublishDispatchAfterDeleteHook(...)` to `afterDelete`.
- **Published-only filtering:** Deleting a `draft`, `in_review`, or unpublished record logs `DELETE` in `audit-logs` and **does not** trigger a webhook rebuild.
- **Published deletion:** Deleting a live `published` record (`editorialStatus === "published" && _status !== "draft"`) triggers `executePublishDispatchWithAudit` with `triggerAction: "delete"`:
  - `Pages`, `Services`, `BlogPosts`, `WebsiteSettings` → `"cms_publish"`
  - `PortfolioProjects` → `"portfolio_publish"`

### Static Rebuild Cleanup Guarantees
- `scripts/build-static.ts` clears `.next/` (including `.next/cache/fetch-cache`) immediately before `next build`, preventing `cache: "force-cache"` from re-emitting deleted CMS pages or API snapshots during consecutive builds.
- Both `scripts/build-static.ts` and `portfolio/scripts/build-portfolio-static.ts` swap existing `out/` into `.out-rollback-backup/` before building so failed builds restore the prior valid export, while passing builds produce a fresh `out/` free of deleted `.html` pages, `sitemap.xml` URLs, and `/llms.txt` entries.
- **Operational note on Hostinger non-destructive `rsync`:** Existing Hostinger deploy workflows omit global `rsync --delete` to protect `wordpress-old`, `.private`, `.tmb`, and hosting directories. When a previously deployed dynamic page URL is intentionally removed from `out/`, either verify/remove that specific obsolete `.html` file cleanly from `public_html` via SSH allowlisted cleanup or handle an explicit redirect/410 rule if required; `sitemap.xml` and `/llms.txt` are overwritten cleanly on upload so search/AI discovery stops indexing the removed URL immediately.

---

## 3. GitHub Actions `repository_dispatch` Routing & Safeguards

| Property | Main Website (`.github/workflows/publish-static-site.yml`) | Portfolio (`.github/workflows/publish-portfolio.yml`) |
| --- | --- | --- |
| Dispatch `event_type` | `cms_publish` only | `portfolio_publish` only |
| CMS Collections Routed | `pages`, `services`, `blog-posts`, `website-settings` | `portfolio-projects` only |
| Auto-publish Repo Variable Gate | `vars.ENABLE_AUTO_PUBLISH == 'true'` (unset/false by default) | `vars.ENABLE_AUTO_PUBLISH == 'true'` (unset/false by default) |
| Production Deploy on `repository_dispatch`? | **No** (`deploy-production` requires explicit manual `workflow_dispatch` on `refs/heads/main` with `deploy_target == 'production'`; `push` never deploys) | Only if **both** `vars.ENABLE_PORTFOLIO_DEPLOY == 'true'` **and** `vars.ENABLE_AUTO_PUBLISH == 'true'` on `refs/heads/main` (or explicit `workflow_dispatch` with `deploy_target == 'deploy-portfolio'`; `push` never deploys) |
| Isolated Staging on `repository_dispatch`? | Only if **both** `vars.ENABLE_AUTO_PUBLISH == 'true'` and `vars.ENABLE_HOSTINGER_DEPLOY == 'true'` (`staging-preview`) | N/A |
| Branch / Path Guard Scripts | `scripts/deploy-production-guard.ts`, `scripts/deploy-target-guard.ts` | `scripts/deploy-portfolio-guard.ts` |
| SSH Security | StrictHostKeyChecking=yes, pinned SHA256 fingerprint | StrictHostKeyChecking=yes, pinned SHA256 fingerprint |

**Current Safeguard State:** Automatic production publishing remains **disabled**:
1. `GITHUB_DEPLOY_DISPATCH_ENABLED` defaults to `false` and is unset/false in CMS environments.
2. `ENABLE_AUTO_PUBLISH` is not enabled in repository variables.
3. Even when `cms_publish` is later enabled for automated builds/staging previews, `.github/workflows/publish-static-site.yml` isolates `deploy-production` behind explicit manual `workflow_dispatch` (`deploy_target: production`) on `refs/heads/main` (`push` builds and validates only, never auto-deploys).

---

## 4. Cloudflare WAF & Verified AI Crawler Access Requirements

### Current `robots.txt` Policy (`talentwavedigital.com` & `work.talentwavedigital.com`)
- **Search & Citation Crawlers Allowed (`Allow: /`, `Disallow: /api/`, main also `Disallow: /hero-concepts/`):**
  - `Googlebot`, `Bingbot`, `Applebot`
  - `OAI-SearchBot`, `ChatGPT-User` (OpenAI search indexing & live user-triggered browsing)
  - `Claude-SearchBot`, `Claude-User` (Anthropic search indexing & user-triggered fetches)
  - `PerplexityBot` (Perplexity answer/citation indexing)
- **Model-Training Crawlers Disallowed (`Disallow: /`):**
  - `GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`, `Bytespider`

### Cloudflare Dashboard Configuration Checklist
Because `robots.txt` is advisory and Cloudflare WAF runs at the edge before Hostinger static files:
1. **Verify vs. Challenge Separation:**
   - Ensure **Bot Fight Mode** / **Super Bot Fight Mode** is configured so **Verified Bots** (`Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`) are **Allowed** (not challenged with JS Managed Challenge / Turnstile, which static HTML/JSON-LD crawlers cannot execute).
   - Enable Cloudflare **AI Crawl Control / Block AI Scrapers and Crawlers** selectively **only** if it respects training vs. search distinctions—do **not** toggle a blanket "Block all AI bots" rule if you want OpenAI Search, Claude Search, and Perplexity citations to function.
2. **Explicit WAF Skip Rule for Public Discovery Artifacts:**
   - Create a custom WAF exception (`Skip` Managed Challenge / Bot Fight Mode, keep Security Level / DDoS intact) matching:
     - `Host` in `{"talentwavedigital.com", "www.talentwavedigital.com", "work.talentwavedigital.com"}`
     - AND `URI Path` in `{"/robots.txt", "/sitemap.xml", "/llms.txt"}` (plus static HTML routes for Verified Bots).
   - Confirm `/api/*` (`cms.talentwavedigital.com/api/inquiries`, `/api/users/login`) retains full rate limiting and bot protection.
3. **Monthly Crawler Verification (`curl` / Cloudflare Security Events):**
   - Inspect Cloudflare **Security → Events** filtering for `403`, `429`, or `Managed Challenge` actions on user-agents `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, and `Bingbot`.
   - Verify HTTP `200` and uncompressed/UTF-8 headers on `https://talentwavedigital.com/robots.txt`, `/sitemap.xml`, and `/llms.txt` (and same on `https://work.talentwavedigital.com`).

---

## 5. Google Search Console & Bing Webmaster Tools Monitoring Process

### Initial Setup & Property Structure
1. **Google Search Console (GSC):**
   - Verify a **Domain property** (`sc-domain:talentwavedigital.com`) via Cloudflare DNS TXT record so both `talentwavedigital.com` and `work.talentwavedigital.com` data are captured cleanly, plus optional URL-prefix views (`https://talentwavedigital.com/`, `https://work.talentwavedigital.com/`).
   - Submit both sitemaps:
     - `https://talentwavedigital.com/sitemap.xml`
     - `https://work.talentwavedigital.com/sitemap.xml`
2. **Bing Webmaster Tools (feeds Bing & Microsoft Copilot search grounding):**
   - Import verified property from GSC or verify `talentwavedigital.com` + `work.talentwavedigital.com` via DNS TXT.
   - Submit both sitemaps listed above.
   - Configure **IndexNow** only as an optional manual/post-deploy ping script after production upload verification (no CMS auto-ping needed while auto-publish is disabled).

### Weekly & Post-Deploy Monitoring Cadence
1. **Sitemaps & Indexing Report:** Confirm Submitted vs. Indexed counts align after each release; investigate any `Excluded by 'noindex'`, `Soft 404`, or `Crawled - currently not indexed` statuses. Verify `/hero-concepts` remains excluded cleanly.
2. **URL Inspection Spot-Check:** After major service/blog/page additions, run **Inspect URL → Test Live URL** on key updated pages to verify rendered HTML, canonical URL, and structured JSON-LD entities are visible to Googlebot without client-only hydration delays.
3. **Rich Results / Enhancements:** Confirm zero errors for Breadcrumbs, Articles (`BlogPosting`), FAQs (where visible FAQ sections exist), and Organization/Local details.
4. **Core Web Vitals & Mobile Usability:** Track LCP, INP, and CLS metrics separately on desktop and mobile—particularly ensuring the homepage 3D WebGL canvas does not introduce CLS or block initial HTML paint.
5. **Search Performance Segmentation:** Review clicks, impressions, average CTR, and average position monthly across `IN`, `AU`, and international markets for branded vs. non-branded queries.

---

## 6. Database Migration History Reconciliation (Local vs. Neon Production)

Read-only inspection against `payload_migrations` (`SELECT id, name, batch, created_at FROM payload_migrations`) established:

| Batch | Migration Name | Local (`localhost/talentwave_payload`) | Production Neon (`ep-dark-fog-biuboiwa.../neondb`) | Notes |
| --- | --- | --- | --- | --- |
| 1 | `20261129_214007_phase2_core_cms` | Applied | Applied | Initial Phase 2 schema |
| 2 | `20261130_065510_phase3_schema_preparation` | Applied | Applied | Phase 3 schema prep |
| 3 | `20261130_212010_phase4c_blog_author_faq_media_alt` | Applied | Applied | Blog author/FAQ + media alt |
| 4 | `20261130_213747_phase4d_inquiries_service_budget_optional_email` | Applied | Applied | Inquiry service/budget |
| 5 | `20261202_090242_phase5_website_pages_expansion` | Applied | Applied | Pages blocks & expansion |
| 6 | `20261204_211434` | Applied | Applied | PortfolioProjects collection |
| 7 | `20261205_103623_phase6_page_builder_aeo_navigation` | Applied | **Pending** (awaiting approval) | Phase 2 20 blocks, AEO fields, Header/Footer nav |
| 8 | `20261210_132950_phase5_webhook_audit_logs` | Applied | **Pending** (awaiting approval) | Additive `enum_audit_logs_action` webhook values + `audit_logs.metadata` jsonb |

**Before any production deployment of updated CMS code:** Obtain explicit owner approval, take a Neon point-in-time snapshot/backup, run `PAYLOAD_DB_PUSH=false npm run migrate` once against Neon to apply pending batches `7` and `8` additively, verify `payload_migrations`, and restart/deploy the CMS process.
