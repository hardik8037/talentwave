# Talentwave Digital — AEO & GEO Visibility Strategy

## 1. Strategic Objective & Scope

This document defines the Answer Engine Optimization (AEO), Generative Engine Optimization (GEO), and search visibility measurement framework for the Talentwave Digital ecosystem:

- **Primary Agency Website:** `https://talentwavedigital.com`
- **Standalone Portfolio Subdomain:** `https://work.talentwavedigital.com`
- **Verified Headquarters:** `112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna, Surat, Gujarat, India` (`Asia/Kolkata`, IST)
- **Verified Contact Channels:** `talentwaveagencyltd@gmail.com`, `+91 90997 20922`, `/contact`
- **Verified Active Client Markets Represented in Portfolio:** India (Surat local growth) and Australia (full-stack digital delivery), plus international remote project delivery from Surat, Gujarat.

> **Editorial Integrity Notice:** Search engine rankings, featured snippets, and AI assistant citations or recommendations cannot be guaranteed. Every claim, schema entity, and structured summary on Talentwave Digital properties must reflect real, verifiable services, real office details, and published client work without fabricated reviews, ratings, awards, or unverified offices.

---

## 2. Core Service & Entity Footprint

Structured schema entities across both sites share unified `@id` references (`https://talentwavedigital.com/#organization`, `https://talentwavedigital.com/#localbusiness`, `https://talentwavedigital.com/#website`, `https://work.talentwavedigital.com/#website`, `https://work.talentwavedigital.com/#collection`) anchored to Talentwave Digital's 11 core service pillars:

1. `SEO & Search Growth` (`/services/seo-search-growth`)
2. `Web Development` (`/services/web-development`)
3. `Google Ads` (`/services/google-ads`)
4. `Meta Ads` (`/services/meta-ads`)
5. `Branding & Identity` (`/services/branding-identity`)
6. `Content Marketing` (`/services/content-marketing`)
7. `Video Marketing` (`/services/video-marketing`)
8. `AI & Workflow Automation` (`/services/ai-workflow-automation`)
9. `Email & WhatsApp Marketing` (`/services/email-whatsapp-marketing`)
10. `Social Media Marketing` (`/services/social-media-marketing`)
11. `Conversion Rate Optimization` (`/services/conversion-rate-optimization`)

---

## 3. Geographic Positioning: India & International Markets

### India (Surat, Gujarat & National)
- **Entity grounding:** `Organization` and `ProfessionalService` schema specify `Surat, Gujarat, IN`, verified street address, Indian phone (`+91-9099720922`), and `Asia/Kolkata` delivery context without creating misleading doorway city pages.
- **Proof alignment:** `work.talentwavedigital.com` documents verified India · Local Growth engagements (such as `Hotel VD Rooms` and `Krishna Taxi Surat`) alongside AI Jewellery Creative work for Indian jewellery houses (`Shri Jewels`, `Irin`, `Shree Balaji Jewellers`, `Nena Jewels`, `The Vault Jeweler`).
- **Editorial focus:** Emphasize technical SEO, local search visibility, Google Business & conversion optimization, WhatsApp lead workflows, and AI creative production workflows suited to Indian SMBs and D2C brands.

### International (Australia & Cross-Border Remote Delivery)
- **Entity grounding:** Explicitly communicate international project delivery conducted from Surat, Gujarat for overseas service businesses—backed by documented `Australia · Full-Stack` engagements (`IT Cures`, `Ultimate Builds`, `Allied Collision`, `Thrive Care`) without inventing fake local branch addresses in Sydney or Melbourne.
- **Editorial focus:** Document timezone overlap workflows, transparent reporting cadences, Next.js static/edge engineering performance, full-stack search + paid acquisition alignment, and multi-market CAC/attribution clarity.

---

## 4. Non-Branded Query Benchmark Panel

Track quarterly visibility across Google, Bing, and generative answer surfaces using a consistent panel of non-branded commercial queries:

| Segment | Benchmark Query | Target Landing Surface(s) |
| --- | --- | --- |
| Local India | `Best digital marketing agencies in Surat` | `/`, `/about`, `https://work.talentwavedigital.com` |
| National India | `SEO agencies for Indian businesses` | `/services/seo-search-growth`, `/blog/seo-technical-authority-architecture` |
| Cross-Border | `Digital marketing agencies for international companies` | `/`, `/services`, `https://work.talentwavedigital.com` |
| Engineering | `Website development agencies in India` | `/services/web-development`, `/blog/nextjs-creative-engineering-high-performance` |
| Brand & Creative | `Branding and creative agencies` | `/services/branding-identity`, `/blog/brand-positioning-over-presence`, `https://work.talentwavedigital.com` |
| AI Automation | `AI automation agencies for businesses` | `/services/ai-workflow-automation`, `/blog/autonomous-marketing-workflows-ai` |

**Evaluation rules per query:**
- Run clean, non-personalized prompts/searches monthly on desktop/clean sessions.
- Record **presence** (not mentioned / mentioned / cited with link), **position/order**, **cited URL**, and **factual accuracy** (does the engine correctly state Surat HQ, real services, and real portfolio work?).
- Track the top 3–5 competing regional/national agencies appearing for the same query to compare content depth, entity clarity, schema coverage, and external corroboration (e.g., LinkedIn, Google Business Profile, client footer links, PR/directories).

---

## 5. Measurement Framework & KPIs

### 5.1 Indexation & Technical Health
- **Important URLs Indexed:** Monitor count and index coverage of `/`, `/about`, `/services`, all 11 `/services/<slug>`, `/blog`, published `/blog/<slug>`, `/contact`, published dynamic CMS pages, and `https://work.talentwavedigital.com/` via Google Search Console and Bing Webmaster Tools.
- **Exclusion Hygiene:** Confirm `/hero-concepts` (`noindex, nofollow` + `Disallow: /hero-concepts/`), draft records, and CMS admin paths (`cms.talentwavedigital.com/admin`) never appear in search indexes.
- **Structured Data Validity:** Monitor zero errors on `Organization`, `ProfessionalService`, `WebSite`, `Service`, `BlogPosting`, `FAQPage`, `BreadcrumbList`, and `CollectionPage` / `CreativeWork` enhancements.

### 5.2 Search Impressions, Clicks & Conversions
- Track **search impressions**, **CTR**, and **clicks** segmented by:
  - Branded vs. non-branded queries
  - Country (`India`, `Australia`, `United States`, `United Kingdom`, etc.)
  - Landing cluster (`/services/*`, `/blog/*`, `https://work.talentwavedigital.com`)
- Correlate organic & AI-referral visits with `/contact` inquiry submissions (`Inquiries` collection in Payload CMS) and WhatsApp Brief Builder starts on `work.talentwavedigital.com`.

### 5.3 AI Crawler Access & Citation Tracking
- **Server / Edge Bot Telemetry (Cloudflare Analytics / Hostinger Access Logs):**
  - Verify `200 OK` responses on `/`, `/sitemap.xml`, `/robots.txt`, and `/llms.txt` for permitted search/citation agents (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Googlebot`, `Bingbot`, `Applebot`).
  - Confirm training-only agents (`GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`, `Bytespider`) respect `Disallow: /` in `robots.txt` and remain separated from search/citation policy.
  - Detect any accidental `403` / `429` / JS-challenge responses from Cloudflare Bot Fight Mode or custom WAF rules blocking search/citation crawlers.
- **Citation & Referral Traffic Tracking:**
  - Inspect analytics referrers and query UTM/source patterns from `chatgpt.com`, `perplexity.ai`, `claude.ai`, and `bing.com/chat` / Copilot without altering user privacy commitments.
  - Audit monthly whether answers cite exact canonical URLs (`https://talentwavedigital.com/...` or `https://work.talentwavedigital.com`) rather than stale WordPress paths or wrong services.

---

## 6. Continuous Content & AEO Maintenance Cadence

1. **On every new Service, Case, or Article in Payload CMS:**
   - Populate `aeo.directAnswer`, `aeo.keyTakeaways`, verified `aeo.references`, `faqs`, `reviewedBy`, and `lastVerifiedAt` before publishing.
   - Verify rendered JSON-LD (`Service` / `BlogPosting` / `FAQPage`) via local static build (`scripts/build-static.ts`) and Rich Results validation.
2. **Monthly Visibility Review:**
   - Export GSC + Bing Webmaster query/country performance (`IN`, `AU`, global).
   - Run the 6-query non-branded benchmark across Google AI Overview / ChatGPT Search / Perplexity / Claude Search and compare cited URLs and competitor positioning.
   - Update stale statistics, service deliverables, or outdated guides in Payload CMS so `updatedAt` and `<lastmod>` stay accurate after static rebuild.
3. **Portfolio Synchronization:**
   - Ensure published clients on `work.talentwavedigital.com` keep accurate `clientWebsiteUrl`, `countryMarket`, `servicesDelivered`, and `publishedAt`/`updatedAt` timestamps so `CreativeWork` schema and `/llms.txt` remain authoritative.
