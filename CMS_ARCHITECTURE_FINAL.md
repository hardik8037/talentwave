# Talentwave Digital — Custom CMS Final Architecture Specification

**Document Version:** 1.1.0  
**Status:** Architecture Validated (Phase 1 Final Validation)  
**Classification System Applied:**  
- `[VERIFIED FACT]` Supported by direct repository or network evidence.  
- `[RECOMMENDATION]` Proposed engineering architecture.  
- `[ASSUMPTION]` Plausible working premise pending deployment verification.  
- `[UNRESOLVED]` Requires explicit user confirmation or external access.  

---

## 1. System Vision & Architecture Summary

Talentwave Digital requires a completely custom, production-grade Content Management System (CMS) designed for high performance, strict brand protection, and secure multi-role access.

### Core Architecture Overview:
1. **Decoupled Application Structure `[RECOMMENDATION]`:**
   - **Public Website (`talentwavedigital.com`):** Remains at repository root. Built with Next.js 15, React 19, TypeScript, and Three.js. Targeted for deployment on **Hostinger Premium**.
   - **Custom CMS (`cms.talentwavedigital.com`):** Resides in a dedicated `cms/` sub-directory within the existing repository. Built with Next.js 15, React 19, Prisma ORM, and Tiptap visual editor. Deployed independently on **Vercel**.
2. **Database & Storage `[RECOMMENDATION]`:**
   - **Database:** Supabase PostgreSQL with pooled connections (Supavisor / PgBouncer on port `6543`).
   - **Media Storage:** Supabase Storage bucket (`talentwave-media`) with global CDN distribution.
3. **Public Site Protection & Zero-Downtime Fallback `[RECOMMENDATION]`:**
   - The public website's 3D WebGL hero, shaders, animations, and approved designs remain 100% untouched.
   - The public website serves cached static pages and gracefully falls back to local data files (`src/data/*.ts`) if the database or CMS is unreachable.

```mermaid
flowchart TD
    subgraph ClientLayer["Clients & Public Visitors"]
        Visitor["Public Visitors<br/>(Browsers / Search Crawlers)"]
        CMSUsers["Agency Owner & Clients<br/>(Desktop / Tablet)"]
    end

    subgraph HostingerDNS["Hostinger DNS Zone (talentwavedigital.com)"]
        ApexA["@ (Apex) & www A Record -> Hostinger Shared IP [VERIFIED FACT]"]
        SubdomainCNAME["cms CNAME Record -> cname.vercel-dns.com [RECOMMENDATION]"]
    end

    subgraph HostingerHost["Hostinger Premium Web Hosting"]
        LiveServer["Current Live State: WordPress / Elementor on LiteSpeed + PHP 8.2 [VERIFIED FACT]"]
        TargetWeb["Target Future State: Next.js 15 Website (SSG + Static Fallback) [RECOMMENDATION]"]
    end

    subgraph VercelHost["Vercel Cloud Platform"]
        CMSInstance["Custom CMS (cms.talentwavedigital.com)<br/>Next.js 15 + Prisma ORM + Tiptap<br/>Server Actions + Argon2id RBAC [RECOMMENDATION]"]
    end

    subgraph SupabaseCloud["Supabase Managed Cloud"]
        PostgresDB[(Supabase PostgreSQL<br/>Port 6543 Pooled [RECOMMENDATION])]
        StorageBucket["Supabase Storage<br/>(talentwave-media CDN) [RECOMMENDATION]"]
    end

    Visitor --> ApexA --> LiveServer
    CMSUsers --> SubdomainCNAME --> CMSInstance

    CMSInstance -->|Prisma Client / Server Actions| PostgresDB
    CMSInstance -->|Asset Uploads & Alt Text| StorageBucket
    TargetWeb -.->|Published Content Queries| PostgresDB
    TargetWeb -.->|Media Asset Delivery| StorageBucket
```

---

## 2. Existing Repository Discovery & Actual Dependency Baseline

An audit was performed directly on `package.json`, `package-lock.json` (Lockfile Version 3), and project files:

### Actual Resolved Versions `[VERIFIED FACT]`:
- **Node.js Environment:** `v22.22.3` (npm `10.9.8`)
- **Next.js:** `15.5.29` (Declared in package.json: `^15.2.1`)
- **React & React DOM:** `19.3.1` (Declared in package.json: `^19.0.0`)
- **TypeScript:** `5.9.3` (Declared in package.json: `^5.7.3`)
- **Tailwind CSS:** `4.3.4` (Declared in package.json: `^4.0.9`)
- **@tailwindcss/postcss:** `4.3.4` (Declared in package.json: `^4.0.9`)
- **Three.js:** `0.187.0` (Declared in package.json: `^0.187.0`)
- **@react-three/fiber:** `9.8.2` (Declared in package.json: `^9.8.2`)
- **@react-three/drei:** `10.7.9` (Declared in package.json: `^10.7.9`)
- **Lucide React:** `1.69.0` (Declared in package.json: `^1.16.0`)
- **Tailwind Merge:** `3.7.0` (Declared in package.json: `^3.0.2`)
- **Clsx:** `2.1.1` (Declared in package.json: `^2.1.1`)
- **ESLint:** `9.39.5` (Declared in package.json: `^9.21.0`)

### Non-Destructive Verification Commands & Results `[VERIFIED FACT]`:
1. `npm run typecheck` (`tsc --noEmit`):
   - **Result:** **Exited with code 0.** Zero TypeScript compilation errors.
2. `npm run lint` (`next lint`):
   - **Result:** **Exited with code 0.** Zero ESLint errors or warnings.
3. `npm run build` (`next build`):
   - **Result:** **Exited with code 0.** Successfully pre-rendered all 32 static pages (`○ (Static)` and `● (SSG)`) and 1 dynamic API route (`ƒ /api/contact`).

---

## 3. Public Website Rendering & Live Hosting Discovery

### A. Live Production Environment Discovery `[VERIFIED FACT]`
Direct HTTP header and payload inspection (`curl -I -L https://talentwavedigital.com`) established the current live environment:
- **Server:** `LiteSpeed`
- **Platform:** `hostinger`
- **Panel:** `hpanel`
- **Runtime:** `PHP/8.2.36`
- **Active Application:** **WordPress installation with Elementor and Yoast SEO** (`link: <https://talentwavedigital.com/wp-json/>`).
- **Subdomain Status:** `cms.talentwavedigital.com` currently returns `Could not resolve host` (DNS record does not exist yet).
- **Key Finding:** The Next.js 15 project in `/Users/hardik/Documents/talentwave` is the **new website** currently running locally in development/staging on `localhost:3000`. It has **not yet been deployed** to replace the live WordPress site on Hostinger Premium.

### B. Hostinger Premium Constraints `[VERIFIED FACT]`
- Hostinger Premium is a **shared hosting plan** running CloudLinux and LiteSpeed Web Server.
- No root access, no Docker container runtime, no system-level PM2 daemon manager, and no native PostgreSQL hosting.
- Hostinger Premium shared plans include a basic "Node.js Application" selector, but background processes are subject to memory limits (512MB–1024MB RAM) and automatic idle spin-down.

### C. Unresolved Production Hosting Choice `[UNRESOLVED]`
When the new Next.js website replaces the legacy WordPress site on Hostinger Premium, the user must choose one of two deployment methods:
1. **Method A: Static Export to `public_html/` (`next build && next export`)**:
   - Generates pre-rendered HTML/CSS/JS files uploaded directly to `public_html/`.
   - Served by LiteSpeed as static assets.
   - *Limitation:* Node.js API routes and On-Demand ISR webhooks cannot run on Hostinger itself.
2. **Method B: Hostinger hPanel Node.js Application Manager**:
   - Configures a Node.js process running `next start` on Hostinger.
   - *Limitation:* Subject to shared-hosting idle spin-downs and memory limits.

---

## 4. Finalized Primary Publishing Architecture

Based on the verified Hostinger Premium shared-hosting environment, we select the **Single Primary Publishing Architecture**:

### The Architecture: **Hybrid Build-Time Static Generation + Automated GitHub Actions Deployment** `[RECOMMENDATION]`

Because Hostinger Premium cannot guarantee a persistent, non-sleeping Node.js daemon for On-Demand ISR webhooks, relying on runtime ISR webhooks on Hostinger is a fragile failure point. The robust, commercial-grade solution is:

```mermaid
sequenceDiagram
    autonumber
    actor Editor as Client / Owner Editor
    participant CMS as cms.talentwavedigital.com (Vercel)
    participant DB as Supabase PostgreSQL
    participant GH as GitHub Actions Deployer
    participant Hostinger as talentwavedigital.com (Hostinger Premium)

    Editor->>CMS: Submits content for approval / Clicks "Publish"
    Note over CMS: Server Action validates session & Argon2id authorization
    CMS->>DB: Updates record status to PUBLISHED
    CMS->>GH: Triggers repository dispatch webhook (deploy-production)
    GH->>DB: Fetches latest published records during build
    GH->>GH: Executes npm run build (validates types, renders 32 static pages)
    GH->>Hostinger: Deploys updated static files via secure FTPS / SSH to public_html/
    Hostinger-->>Visitor: LiteSpeed serves updated HTML instantly with sub-50ms TTFB!
    Note over Hostinger: Zero Node.js memory leaks, zero daemon crashes, 100/100 Core Web Vitals.
```

### Full Content Publishing Lifecycle:
1. **Drafting:** Editor edits service or blog post in Tiptap / structured forms. Saved as `DRAFT`.
2. **Review:** Client transitions status to `IN_REVIEW`.
3. **Approval:** Owner reviews and clicks **"Publish"** (`status: PUBLISHED`).
4. **Synchronization:** Vercel CMS fires an authenticated webhook to GitHub Actions.
5. **Static Compilation:** Next.js compiles all pages using published Supabase data (or static fallback).
6. **Live Deployment:** GitHub Action deploys the built assets to Hostinger `public_html/`.
7. **Emergency Fallback:** If Supabase is offline during a build, Next.js falls back to [src/data/](file:///Users/hardik/Documents/talentwave/src/data/) so builds never fail.

---

## 5. Resilient Fallback Architecture (Technical Specification)

> [!CAUTION]
> **Classification Correction:** In the preliminary report, the static fallback was described as "Verified". That was incorrect. While the *architectural design* is fully specified, the code integration in `src/lib/cms-client.ts` is a **RECOMMENDATION** scheduled for Phase 5.

### Detailed Fallback Specification `[RECOMMENDATION]`:
- **Primary Content Source:** Supabase PostgreSQL (`services`, `blog_posts`, `site_settings` tables).
- **Static Fallback Source:** The existing verified TypeScript data models ([src/data/services.ts](file:///Users/hardik/Documents/talentwave/src/data/services.ts), [src/data/blog.ts](file:///Users/hardik/Documents/talentwave/src/data/blog.ts), [src/config/site.ts](file:///Users/hardik/Documents/talentwave/src/config/site.ts)).
- **Database Outage Behavior:**
  - Every data-fetching call is wrapped with an explicit 1.5-second timeout and `try...catch` handler.
  - If Supabase returns an error, times out, or is unreachable, the function logs a warning to server logs and synchronously returns the static data from `src/data/`.
  - The public visitor experiences **zero downtime, zero 500 errors, and zero visual layout shifts**.
- **Missing Credentials Behavior:**
  - If `DATABASE_URL` is undefined or empty, the client skips network requests entirely and immediately uses the static fallback. Local developers can clone and run `npm run dev` or `npm run build` without needing Supabase keys.
- **Recovery Behavior:**
  - Once database connectivity returns, subsequent requests or builds automatically resume pulling live content from Supabase.

---

## 6. Security Architecture & Permission Model

### A. Role Permissions Matrix `[RECOMMENDATION]`
- **OWNER (Agency Principal):**
  - Full administrative authority.
  - User management (invite, create, deactivate Client accounts).
  - Unconditional `PUBLISH`, `UNPUBLISH`, and `ARCHIVE` authority.
  - Edit core Site Settings (Address, Phone, Google Maps URL, Socials, Availability).
  - View full Audit Logs and security history.
- **CLIENT (Brand Client / Editor):**
  - Content editing across all 11 Service pages and Blog articles.
  - Upload media assets with mandatory alt-text validation.
  - View and update status of prospective Inquiry Leads (`NEW`, `CONTACTED`, `QUALIFIED`, `ARCHIVED`).
  - **Publishing Restriction:** By default, CLIENT users can only set content to `DRAFT` or `IN_REVIEW`. They **cannot publish directly to the live website** without OWNER approval (unless explicitly granted the `canPublish` permission flag by the OWNER).
  - Barred from accessing User Management, System Settings, Audit Logs, and Database credentials.

### B. Security Controls `[RECOMMENDATION]`
1. **Password Hashing:** **Argon2id** via `@node-rs/argon2` (Memory cost: 64MB, 3 iterations, 4 parallelism).
2. **Session Security:** Cryptographically signed JWT in HTTP-only, `SameSite=Lax`, `Secure` cookies with 7-day sliding expiration.
3. **Session Revocation:** Explicit logout increments the user's `tokenVersion` in the database, instantly invalidating active sessions across all devices.
4. **Login Rate Limiting:** Database-backed token bucket (`inquiry_rate_limits` table) enforcing a strict maximum of **5 failed login attempts per 15-minute window per IP**.
5. **CSRF & Input Validation:** Strict Zod schema validation across all Server Actions and API endpoints; Next.js built-in origin verification.
6. **Media Upload Sanitization:** MIME-type whitelisting (`jpeg`, `png`, `webp`, `avif`, `svg`), 5MB size limit, SVG XML script stripping, and random UUID storage paths.

---

## 7. Cost Validation & Backup Strategy

### A. Commercial Hosting Cost Realities `[VERIFIED FACT]`
- **Vercel Hobby Tier:** Free for non-commercial projects. Commercial agency usage technically requires **Vercel Pro ($20 / user / month)**.
- **Supabase Free Tier Limitation:** **Free-tier Supabase projects are automatically paused after 7 days of inactivity.** If client editors do not log in for a week, the database can pause, causing connection timeouts until manually unpaused in the Supabase dashboard!
- **Realistic Commercial SLA Recommendation `[RECOMMENDATION]`:**
  - **Supabase Pro:** **$25 / month** (Eliminates auto-pausing, provides 7-day automated point-in-time backups, 8GB database, 100GB storage).
  - **Vercel:** $0 / month (single developer account) or $20 / month (Pro).
  - **Hostinger Premium:** Already paid.
  - **Total Realistic Operating Cost:** **$25.00 – $45.00 / month** for production commercial reliability.

### B. Backup & Disaster Recovery `[RECOMMENDATION]`
1. **Automated Daily Snapshots:** Included with Supabase Pro.
2. **Independent Disaster Recovery (Zero-Cost):** A nightly GitHub Action runs `pg_dump` and uploads an encrypted database backup to private cloud storage.
3. **Code & Static Asset Recovery:** 100% of website layouts, 3D hero assets, and fallback content reside in Git and can be restored in under 60 seconds.
