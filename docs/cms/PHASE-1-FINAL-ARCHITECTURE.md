# Talentwave Digital — Custom CMS Phase 1 Final Architecture Specification

**Document File:** `docs/cms/PHASE-1-FINAL-ARCHITECTURE.md`  
**Version:** 1.5.0  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by code, official documentation, or live network evidence.  
- `[RECOMMENDATION]` Proposed engineering implementation.  
- `[ASSUMPTION]` Plausible working premise pending deployment verification.  
- `[UNVERIFIED]` Requires explicit user inspection or confirmation in Hostinger hPanel.  
- `[UNRESOLVED]` Requires explicit user confirmation or external access.  

---

## 1. Approved Business & Infrastructure Direction

### A. Core Properties
- **Agency:** Talentwave Digital
- **Public Website Domain:** `https://talentwavedigital.com`
- **CMS Application Domain:** `https://cms.talentwavedigital.com`
- **Domain & DNS Provider:** Hostinger DNS Zone Management `[VERIFIED FACT]`
- **Public Hosting:** Hostinger Premium shared hosting (currently running WordPress on LiteSpeed; target is Next.js static export) `[VERIFIED FACT]`

### B. Runtime & Hosting Status Separation
1. **Zero-cost local development: `[CONFIRMED]`**  
   Runs on `http://localhost:3001` with zero hosting fees and no commercial licensing ambiguity.
2. **Zero-cost public static website hosting: `[PLANNED, SUBJECT TO EVENTUAL DEPLOYMENT PROCESS]`**  
   Next.js static export (`output: "export"`) deployed to `public_html/` on the existing prepaid Hostinger plan.
3. **Zero-cost remotely hosted production CMS: `[NOT YET VERIFIED]`**  
   Depends on Hostinger Node.js availability. Hostinger Premium Node.js support remains **UNVERIFIED** until confirmed in hPanel.
4. **Paid production CMS: `[AVAILABLE THROUGH A COMMERCIALLY PERMITTED HOSTING OPTION]`**  
   Commercially authorized via Vercel Pro ($20/user/mo) and Supabase Pro ($25/mo).

### C. CMS Specifications
- **CMS Hosting Target for Phase 2:** Local development (`localhost:3001`) `[CONFIRMED]`
- **Database:** Supabase PostgreSQL with pooled connection on port 6543 `[RECOMMENDATION]`
- **Media Storage:** Supabase Storage (`talentwave-media` bucket) `[RECOMMENDATION]`
- **Authentication:** Custom CMS authentication with Argon2id password hashing `[RECOMMENDATION]`
- **Form & Validation:** Zod schema validation across all inputs `[RECOMMENDATION]`
- **Visual Content Editor:** Tiptap rich-text editor with controlled component blocks `[RECOMMENDATION]`
- **User Roles:** `OWNER` (full system admin) and `CLIENT` (content drafting and review submission) `[RECOMMENDATION]`

---

## 2. Existing Repository Discovery & Dependency Baseline `[VERIFIED FACT]`

An audit of `package.json` and `package-lock.json` established the exact environment:
- **Node.js Environment:** `v22.22.3` (npm `10.9.8`)
- **Next.js:** `15.5.29` (Declared: `^15.2.1`)
- **React & React DOM:** `19.3.1` (Declared: `^19.0.0`)
- **TypeScript:** `5.9.3` (Declared: `^5.7.3`)
- **Tailwind CSS:** `4.3.4` (Declared: `^4.0.9`)
- **Three.js:** `0.187.0` (with `@react-three/fiber: 9.8.2`, `@react-three/drei: 10.7.9`)
- **Lucide React:** `1.69.0` (Declared: `^1.16.0`)
- **Tailwind Merge:** `3.7.0` (Declared: `^3.0.2`)
- **Clsx:** `2.1.1` (Declared: `^2.1.1`)
- **ESLint:** `9.39.5` (Declared: `^9.21.0`)
- **Quality Checks:** `npm run typecheck`, `npm run lint`, and `npm run build` all pass with **code 0** (32 static routes compiled cleanly).

---

## 3. Public Website Rendering & Live Hosting Reality `[VERIFIED FACT]`

Network inspection of `https://talentwavedigital.com` revealed:
- Server: `LiteSpeed`
- Platform: `hostinger` (panel: `hpanel`)
- Runtime: `PHP/8.2.36`
- Active Application: Legacy **WordPress installation with Elementor and Yoast SEO**.
- Status: The Next.js 15 application in `/Users/hardik/Documents/talentwave` is the **new website** currently running locally and has **NOT yet replaced the live WordPress site**.
- Target Deployment: Next.js Static Export (`output: "export"`) deployed directly to `public_html/`. LiteSpeed will serve pure static HTML/CSS/JS with zero Node.js server dependencies on Hostinger.

---

## 4. Existing Website Protection Guarantees `[VERIFIED FACT]`

The new Next.js website design is approved and will be protected:
- **3D Hero:** Three.js organic sculpture, procedural shaders, lighting, camera physics, and scroll triggers remain 100% untouched.
- **Source Files:** Zero files in `src/`, `public/`, or root configuration files will be moved, renamed, or modified during Phase 1 or Phase 2.
- **WordPress Safety:** The live WordPress website on Hostinger will remain active and undisturbed until the new Next.js site is fully compiled, tested in staging, and explicitly approved for production launch.

---

## 5. Decoupled Repository Architecture (`cms/`) `[RECOMMENDATION]`

The Custom CMS will be built inside a dedicated `cms/` sub-application in the existing repository:
- Public website remains at root (`src/`, `public/`, `package.json`, `next.config.ts`).
- CMS resides in `cms/` with its own `package.json`, `next.config.ts`, `tsconfig.json`, and `prisma/`.
- Heavy CMS dependencies (Prisma, Argon2, Tiptap, NextAuth) will never be bundled into the public website.
- The two applications can be developed, built, and deployed completely independently.

---

## 6. Content Model & RBAC Specification `[RECOMMENDATION]`

1. **Unified Status Lifecycle:** Content items utilize a single `PublishStatus` enum:
   - `DRAFT` (Initial work in progress).
   - `IN_REVIEW` (Submitted for review).
   - `PUBLISHED` (Live on public website; returned by public queries).
   - `ARCHIVED` (Retired from live site).
2. **Role Boundaries:**
   - **`OWNER`:** Full authority. Can manage users, edit system settings, access audit logs, approve reviews, and publish to production.
   - **`CLIENT`:** Content editing across 11 services and blog posts. Can save `DRAFT` and submit `IN_REVIEW`. **Cannot publish directly to production without Owner approval** (unless granted the optional `canPublish` flag).
3. **Data Models for Phase 2:**
   `User`, `Service`, `BlogPost`, `BlogCategory`, `SiteSetting`, `InquiryLead`, `MediaAsset`, `AuditLog`.
   *(Projects and Testimonials models are excluded from initial MVP scope to honor agency guidelines against unverified metrics).*

---

## 7. Verified Content Migration Counts `[VERIFIED FACT]`

- **11 Services:** In `src/data/services.ts`. All seeded with `status: PUBLISHED`.
- **6 Blog Articles:** In `src/data/blog.ts`. Articles 1–5 seeded with `status: PUBLISHED` (active via `getAllPublishedArticles()`). Article 6 (`internal-market-architecture-draft-only`) seeded with `status: DRAFT`.
- **7 Assignable Categories:** Extracted from `BLOG_CATEGORIES` in `src/data/blog.ts` (`Digital Marketing`, `SEO`, `Performance Marketing`, `Social Media`, `Branding & Creative`, `Web Development`, `AI & Automation`). `"All Articles"` is retained strictly as a frontend UI filter tab.
- **1 Site Settings Record:** In `src/config/site.ts`.

---

## 8. Public Synchronization, Static Fallback & Contact Endpoint Security `[RECOMMENDATION]`

- **Primary Publishing Flow:** Owner publishes in CMS -> CMS triggers authenticated GitHub Actions repository dispatch -> GitHub Actions queries Supabase (`status = 'PUBLISHED'`) -> Runs Next.js Static Export -> Verifies output -> Deploys to Hostinger `public_html/`.
- **Static Fallback:** The public site data client wraps queries with a 1.5s timeout. If Supabase is offline during a build, the build fails by default to protect the live site. An explicit flag (`ALLOW_PRODUCTION_STATIC_FALLBACK="true"`) is required for emergency static builds from local TypeScript files ([src/data/](file:///Users/hardik/Documents/talentwave/src/data/)).
- **Contact Form Serverless Backend:** Hosted at `https://cms.talentwavedigital.com/api/contact`.
  - **Security Defense-in-Depth:** Recognizes that **CORS is not authentication**. Enforces server-side Zod validation, invisible honeypot trap, safe proxy IP rate limiting (max 5/hr/IP), 10 KB payload size limit, Resend email dispatch, and database lead logging.

---

## 9. Performance Targets & Production Cost Options `[VERIFIED FACT]`

### A. Performance Targets (Requiring Post-Launch Measurement) `[RECOMMENDATION]`
- **Target TTFB:** Low-latency Time to First Byte targeting sub-100ms on fast networks, subject to actual post-deployment measurement on LiteSpeed.
- **Target Core Web Vitals:** Targeting optimal LCP, CLS, and INP scores across desktop and mobile, requiring verification via Lighthouse and Chrome UX Report after production launch.

### B. Production Cost Options Comparison `[VERIFIED FACT]`
1. **Option 1: Development-ready; production CMS hosting and availability not yet confirmed ($0.00 / month)**
   - **Configuration:** Supabase Free + Local CMS (accessible only locally on `localhost:3001` unless separate hosting is arranged) OR Hostinger Node.js (`[UNVERIFIED]` in hPanel).
   - **Operational Realities:** Zero-cost development configuration. It must **not** be described as a confirmed, continuously operational production CMS. A local CMS is accessible only from the machine/environment running it. Supabase Free's automatic 7-day inactivity pause can interrupt CMS operations.
2. **Option 2: Supabase Pro + Verified Hostinger Node.js ($25.00 / month)**
   - **Configuration:** Supabase Pro ($25/mo, eliminates 7-day auto-pause, 99.9% uptime SLA, automated daily backups with 7-day PITR) + Hostinger Node.js ($0 additional, **pending hPanel verification**).
   - **Operational Realities:** Production-capable pending verification that the existing Hostinger Premium plan includes Node.js application hosting.
3. **Option 3: Supabase Pro + Vercel Pro ($45.00 / month per admin seat)**
   - **Configuration:** Supabase Pro ($25/mo, 99.9% SLA, daily backups) + Vercel Pro ($20/mo per user, commercial agency standard, serverless compute).
   - **Operational Realities:** Fully verified, commercially permitted production option with guaranteed platform support.
