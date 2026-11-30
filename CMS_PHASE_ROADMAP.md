# Talentwave Digital — Custom CMS Phased Implementation Roadmap

**Document Version:** 1.1.0  
**Status:** Phase 1 Architecture Validated (Phase 2 NOT Approved Yet)  

---

## 1. Governance & Strict Phase Gating

To guarantee zero regression to the approved public website and maintain rigorous security standards, the Custom CMS will be built incrementally across six bounded phases.

> [!IMPORTANT]
> **Strict Phase Gates:**
> - No phase may commence until the preceding phase meets 100% of its acceptance criteria and receives explicit client sign-off.
> - The public website source files (`src/`) are not touched until Phase 5.
> - Production database operations and DNS changes are strictly controlled.

```mermaid
flowchart LR
    P1["Phase 1: Architecture & Technical Validation<br/>[COMPLETED - Awaiting Sign-Off]"] --> P2["Phase 2: Database Initialization & Content Migration<br/>[NOT APPROVED YET]"]
    P2 --> P3["Phase 3: CMS Scaffolding & RBAC Auth"]
    P3 --> P4["Phase 4: Content Management & Editors"]
    P4 --> P5["Phase 5: Public Site Integration & Fallback"]
    P5 --> P6["Phase 6: Production Deployment & Audit"]
```

---

## 2. Phase-by-Phase Roadmap

### Phase 1: Architecture, Technical Discovery & Hostinger Validation (COMPLETED)
- **Scope:** Repository discovery, lockfile dependency verification, live Hostinger server inspection (WordPress on LiteSpeed established), decoupled architecture specification, security planning, and content migration mapping.
- **Deliverables:**
  - `CMS_ARCHITECTURE_FINAL.md` (v1.1.0)
  - `CMS_PHASE_ROADMAP.md` (v1.1.0)
  - `CMS_SECURITY_PLAN.md` (v1.1.0)
  - `CMS_DEPLOYMENT_PLAN.md` (v1.1.0)
  - `CMS_SCHEMA.md`
  - Phase 1 Final Validation Report Artifact
- **Verification Gate:**
  - [x] Zero changes to public website source files (`src/`).
  - [x] No dependencies installed.
  - [x] Verified actual versions (`next: 15.5.29`, `react: 19.3.1`, `typescript: 5.9.3`, `tailwindcss: 4.3.4`).
  - [x] Verified live hosting state via network discovery (`PHP 8.2 / LiteSpeed / WordPress`).
  - [x] Reclassified static fallback as `[RECOMMENDATION]` pending Phase 5 implementation.
  - [x] Corrected commercial hosting cost projections ($25–$45/mo realistic SLA).
- **Status:** **COMPLETED — Awaiting User Approval to Begin Phase 2.**

---

### Phase 2: Database Initialization & Content Migration (PENDING APPROVAL)
- **Prerequisites:** Explicit user approval of this Phase 1 validation report.
- **Exact Step-by-Step Implementation Sequence:**
  1. **Step 2.1 — Supabase Project Creation:** Set up Supabase project, retrieve pooled connection string (`DATABASE_URL` via port 6543) and direct connection string (`DIRECT_URL` via port 5432). Create Supabase Storage bucket (`talentwave-media`).
  2. **Step 2.2 — Prisma Schema Initialization:** Create `cms/prisma/schema.prisma` with approved models (`User`, `Service`, `BlogPost`, `SiteSetting`, `InquiryLead`, `MediaAsset`, `AuditLog`).
  3. **Step 2.3 — Prisma Migration Execution:** Run `npx prisma db push` or `npx prisma migrate dev` using `DIRECT_URL` to create database tables.
  4. **Step 2.4 — Develop Idempotent Seed Migration Script (`cms/prisma/seed.ts`):**
     - Reads all 11 services from `src/data/services.ts`.
     - Reads all 6 blog articles from `src/data/blog.ts`.
     - Reads verified contact and site settings from `src/config/site.ts`.
     - Inserts records with `status: 'PUBLISHED'` (or `'DRAFT'` for draft posts).
  5. **Step 2.5 — Migration Audit & Verification:** Execute seed script and generate a formal migration report:
     - Source record count: 11 services, 6 blog posts, 1 site setting record.
     - Imported record count.
     - Failed / skipped / duplicate count.
- **Verification Gate:**
  - Exactly 11 services and 6 blog posts verified in database.
  - 100% field preservation with zero data truncation or invented placeholders.

---

### Phase 3: CMS Scaffolding & RBAC Authentication
- **Prerequisites:** Phase 2 completion and verification report approval.
- **Scope:**
  - Initialize the `cms/` Next.js 15 App Router project in the repository.
  - Configure Tailwind CSS v4 styling matching Talentwave dark Liquid Glass design tokens.
  - Implement custom authentication using Argon2id password hashing and secure HTTP-only JWT cookies.
  - Build responsive CMS layout (sidebar, topbar, role indicator, logout).
  - Implement server-side role-based authorization guards (`OWNER` vs `CLIENT`).
  - Implement database token-bucket rate limiting on `/login`.
- **Deliverables:** `cms/src/app/(auth)/login/page.tsx`, `cms/src/app/(dashboard)/layout.tsx`, `cms/src/lib/auth.ts`.

---

### Phase 4: Content Management & Visual Editors
- **Prerequisites:** Phase 3 completion.
- **Scope:**
  - **Services Module:** Structured form editor for all 11 services.
  - **Blog Module:** Editorial list, category filter, and Tiptap rich-text editor.
  - **Media Library:** Asset manager integrated with Supabase Storage, WebP compression, dimension calculation, and mandatory alt-text validation.
  - **Site Settings Module:** Restricted to `OWNER`. Edit address, phone, Google Maps URL, social media links, and studio availability badge.
  - **Inquiry Leads Pipeline:** Table view with status updates (`NEW`, `CONTACTED`, `QUALIFIED`, `ARCHIVED`) and CSV export.
  - **Publishing Lifecycle:** Implement single `PublishStatus` (`DRAFT`, `IN_REVIEW`, `PUBLISHED`, `ARCHIVED`). Clients submit for review; Owners publish.
  - **Audit Logging:** Record all state modifications in `audit_logs`.

---

### Phase 5: Public Website Integration & Fallback
- **Prerequisites:** Phase 4 completion.
- **Scope:**
  - Build `src/lib/cms-client.ts` in the public website to query published content from Supabase PostgreSQL.
  - Implement **Zero-Downtime Static Fallback**: If Supabase credentials are missing or the database connection times out (>1.5s), data queries immediately fall back to local static files (`src/data/*.ts`).
  - Implement `/api/revalidate` route on the public website with a secure `REVALIDATION_SECRET` token.
  - Connect dynamic service and blog pages to the resilient data-access layer.
- **Verification Gate:**
  - Intentionally disconnecting the database verifies that the public website continues serving 100% of pages from static fallback without errors or layout shifts.
  - 3D hero WebGL canvas, shaders, and animations remain completely unaffected.

---

### Phase 6: Production Deployment & Final Audit
- **Prerequisites:** Phase 5 completion.
- **Scope:**
  - Deploy CMS to Vercel connected to `cms.talentwavedigital.com`.
  - Configure Hostinger DNS CNAME for `cms` pointing to `cname.vercel-dns.com`.
  - Replace legacy WordPress site on Hostinger with the compiled Next.js website.
  - Verify SSL provisioning on both domains.
  - Conduct full end-to-end security audit and Core Web Vitals audit.
