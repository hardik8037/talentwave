# Talentwave Digital — Phase 2 Corrected Execution Plan & Guardrails

**Document File:** `docs/cms/PHASE-2-EXECUTION-PLAN.md`  
**Version:** 1.2.0  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by code or platform constraints.  
- `[RECOMMENDATION]` Proposed engineering implementation.  
- `[UNRESOLVED]` Requires explicit user confirmation or external access.  

---

## 1. Execution Principles & Pre-Authorization Boundaries

> [!CRITICAL]
> **Pre-Approval Status: NOT AUTHORIZED YET.**  
> This document details the exact, step-by-step engineering plan for Phase 2. No implementation commands, database table creations, Prisma migrations, or dependency installations will occur until the user provides explicit written approval.

---

## 2. Step-by-Step Implementation Sequence

```mermaid
flowchart TD
    S2_1["Step 2.1: Supabase Project & Storage Setup<br/>(External Resource Provisioning)"] --> S2_2["Step 2.2: Prisma Schema & Versioned Migration<br/>(schema.prisma & npx prisma migrate dev)"]
    S2_2 --> S2_3["Step 2.3: Idempotent Seed Migration Script<br/>(11 Services, 6 Articles, 7 Categories, 1 Settings)"]
    S2_3 --> S2_4["Step 2.4: Data Integrity & Verification Audit<br/>(Automated Record Assertions)"]
    S2_4 --> S2_5["Step 2.5: Phase 2 Sign-Off Report<br/>(Stop & Present to Client)"]
```

---

### Step 2.1 — Supabase Managed Infrastructure Setup
- **Objective:** Provision the cloud database and media storage bucket.
- **Services Involved:** Supabase PostgreSQL, Supabase Storage (`talentwave-media`).
- **Dependencies:** User creates Supabase project or supplies credentials.
- **Expected Output:**
  - `DATABASE_URL` (Supavisor pooler on port 6543 with `?pgbouncer=true`).
  - `DIRECT_URL` (Session connection on port 5432).
  - Public Storage bucket URL for `talentwave-media`.
- **Risks:** Free-tier 7-day auto-pausing.
- **Risk Mitigation:** Schedule keep-alive ping or upgrade to Supabase Pro ($25/mo) upon commercial launch.
- **Cost Impact:** $0.00 / month (Free tier) or $25.00 / month (Pro).

---

### Step 2.2 — Prisma Schema & Versioned Migration Initialization
- **Objective:** Establish the declarative Prisma schema and generate timestamped, version-controlled SQL migration files.
- **Files Involved:**
  - `cms/prisma/schema.prisma`
  - `cms/prisma/migrations/2026XXXXXXXXXX_init_cms_schema/migration.sql`
- **Dependencies:** Step 2.1 completion; valid `DIRECT_URL`.
- **Required Commands:**
  - In Development / Staging:
    ```bash
    npx prisma migrate dev --name init_cms_schema
    ```
  - In Production (when deploying):
    ```bash
    npx prisma migrate deploy
    ```
- **Strict Prohibitions `[VERIFIED FACT]`:**
  - **`npx prisma db push` is strictly prohibited.**
  - **`npx prisma migrate dev` must NEVER be run against the production database.**
- **Expected Output:**
  - Normalized database tables: `users`, `services`, `service_challenges`, `service_capabilities`, `service_deliverables`, `service_process_steps`, `service_reasons`, `service_faqs`, `blog_posts`, `blog_sections`, `blog_categories`, `site_settings`, `inquiry_leads`, `media_assets`, `audit_logs`.
- **Verification Method:** Query PostgreSQL `information_schema.tables` and `_prisma_migrations` to confirm all 15 tables are created.

---

### Step 2.3 — Idempotent Content Seeding Implementation
- **Objective:** Populate Supabase with 100% of existing content from local TypeScript source files without data loss or duplicate records.
- **Files Involved:**
  - `cms/prisma/seed.ts`
  - Source data: [src/data/services.ts](file:///Users/hardik/Documents/talentwave/src/data/services.ts), [src/data/blog.ts](file:///Users/hardik/Documents/talentwave/src/data/blog.ts), [src/config/site.ts](file:///Users/hardik/Documents/talentwave/src/config/site.ts).
- **Dependencies:** Step 2.2 completion.
- **Execution Command:**
  ```bash
  npx ts-node cms/prisma/seed.ts
  ```
- **Verified Target Counts `[VERIFIED FACT]`:**
  - **11 Services:** All seeded with `status: PUBLISHED`.
  - **6 Blog Articles:** Preserving original state: 5 articles seeded with `status: PUBLISHED`, 1 article (`internal-market-architecture-draft-only`) seeded with `status: DRAFT`.
  - **7 Blog Categories:** (`Digital Marketing`, `SEO`, `Performance Marketing`, `Social Media`, `Branding & Creative`, `Web Development`, `AI & Automation`). Note: `"All Articles"` is retained strictly as a frontend UI filter tab.
  - **1 Site Settings Record:** Verified address, phone, email, Google Maps URL, socials, availability.
  - **1 Default Owner Account:** Initial credentials with forced password reset on first login.
- **Risks:** Overwriting production copy on subsequent runs.
- **Risk Mitigation:** Upsert logic targets unique `slug` and preserves existing records.

---

### Step 2.4 — Data Integrity & Verification Audit
- **Objective:** Programmatically verify that every single field, array item, and nested relationship was imported with 100% fidelity.
- **Files Involved:** `cms/prisma/verify.ts`
- **Verification Assertions:**
  1. `count(services) === 11`
  2. `count(blog_posts) === 6` (5 `PUBLISHED`, 1 `DRAFT`)
  3. `count(blog_categories) === 7`
  4. For each service: Verify `challenges.length > 0`, `deliverables.length > 0`, `processSteps.length === 5`, and `faqs.length > 0`.
  5. Text hashing verification: Compare hashes of `positioningStatement` between TypeScript source and PostgreSQL to guarantee zero truncation.
- **Expected Output:** Formal Phase 2 Migration Audit Report (Source count, Imported count, Skipped count, Failed count, Duplicate count).

---

### Step 2.5 — Phase 2 Completion Report & Sign-Off Gate
- **Objective:** Present the completed Phase 2 report to the client.
- **Strict Stop Condition:** Stop and await user approval before proceeding to Phase 3 (CMS frontend scaffolding and Tiptap editor).
