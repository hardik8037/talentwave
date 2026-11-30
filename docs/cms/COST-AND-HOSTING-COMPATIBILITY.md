# Talentwave Digital — Custom CMS: Hosting Evaluation & Monthly Cost Specification

**Document File:** `docs/cms/COST-AND-HOSTING-COMPATIBILITY.md`  
**Version:** 1.4.0  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by official platform documentation, repository code, or live network inspection.  
- `[RECOMMENDATION]` Proposed engineering implementation backed by technical analysis.  
- `[ASSUMPTION]` Plausible working premise pending deployment verification.  
- `[UNVERIFIED]` Requires explicit user inspection or confirmation in Hostinger hPanel.  
- `[UNRESOLVED]` Requires external credentials or testing.  

---

## 1. Executive Summary & Infrastructure Status Separation

To ensure absolute clarity regarding operational readiness and commercial production costs, the following four hosting and runtime statuses are strictly separated:

1. **Zero-cost local development: `[CONFIRMED]`**  
   The CMS runs locally on `http://localhost:3001`. It carries zero monthly hosting cost, zero commercial licensing restrictions, and is 100% development-ready for Phase 2 implementation.
2. **Zero-cost public static website hosting using existing prepaid Hostinger plan: `[PLANNED, SUBJECT TO EVENTUAL DEPLOYMENT PROCESS]`**  
   The public website will be compiled via Next.js Static Export (`output: "export"`) and served by LiteSpeed on the user's existing prepaid Hostinger Premium plan. This path is planned and subject to the final deployment and cutover process in Phase 6.
3. **Zero-cost remotely hosted production CMS: `[NOT YET VERIFIED]`**  
   A remote zero-cost production CMS depends on whether the user's existing Hostinger Premium plan includes persistent Node.js application hosting. This capability remains **UNVERIFIED** until confirmed directly in the user's Hostinger hPanel. It must **not** be assumed.
4. **Paid production CMS: `[AVAILABLE THROUGH A COMMERCIALLY PERMITTED HOSTING OPTION]`**  
   A fully managed, commercially permitted production CMS is available through Vercel Pro ($20/user/month), paired with Supabase Pro ($25/month) or Supabase Free.

---

## 2. Platform-by-Platform Commercial Compliance & SLA Realities

### A. Vercel Hobby vs. Vercel Pro `[VERIFIED FACT]`
- **Vercel Hobby Terms of Service `[VERIFIED FACT]`:**  
  Vercel's Terms of Service explicitly restrict the Hobby tier to personal, non-commercial projects. Business staging, client review, and commercial agency operations are not permitted on Hobby.
- **Development Policy `[RECOMMENDATION]`:**  
  **Vercel Hobby is NOT recommended for internal business staging or commercial production.** During development and testing in Phase 2–4, CMS development will run **locally on `http://localhost:3001`**, completely bypassing cloud platform licensing restrictions at $0 cost.
- **Vercel Pro for Commercial Production `[VERIFIED FACT]`:**  
  Vercel Pro is fully authorized for commercial agency and client management. Pricing is **$20.00 / user / month**.

---

### B. Supabase Free vs. Supabase Pro Availability & Backups `[VERIFIED FACT]`

#### 1. Supabase Free Tier Realities `[VERIFIED FACT]`:
- **Inactivity Pause Rule:** Projects automatically pause after **7 days of inactivity** (no API or dashboard activity).
- **Interruption Behavior:** While paused, the PostgreSQL instance is shut down. Connections fail with `ECONNREFUSED` / timeout; REST and Auth APIs return `503 Service Unavailable`. This can interrupt CMS operations at any time after 7 days without queries.
- **Local / Environment Limitation:** A local CMS application (`localhost:3001`) is accessible only from the machine/environment running it unless external network tunneling or remote hosting is arranged.
- **Public Website Isolation:** The public website remains online because it is deployed as static files served by LiteSpeed, completely independent of Supabase.
- **CMS Impact:** CMS login, content editing, and inquiry pipeline management are offline until manually restored.
- **Recovery Procedure:** The project owner must log into `https://app.supabase.com` and click **"Restore project"** (takes 1–5 minutes).
- **Synthetic Keep-Alive Reality `[RECOMMENDATION]`:** While an external cron job querying the database can reset the inactivity timer during development, it **does not provide a production SLA** and cannot be treated as guaranteed uptime.

#### 2. Supabase Pro Tier Realities `[VERIFIED FACT]`:
- **Uptime & Reliability:** Supabase Pro eliminates the 7-day automatic inactivity pause. It is backed by Supabase's published **99.9% uptime SLA** (subject to their service terms). **No claim of 100% guaranteed uptime is made.**
- **Backups:** Automated daily backups with **7-day point-in-time recovery (PITR)**.
- **Capacity:** 8 GB database storage, 100 GB file storage, 250 GB bandwidth.
- **Pricing:** **$25.00 / month** flat base fee.

---

### C. Hostinger Premium Node.js Hosting `[UNVERIFIED]`
- **Plan Status `[VERIFIED FACT]`:** Active Hostinger Premium plan currently hosting WordPress on LiteSpeed.
- **Node.js Selector Availability `[UNVERIFIED]`:** Do **not** assume that Hostinger Premium supports the required production Node.js application hosting. Hostinger officially advertises Node.js on Business and Cloud plans. Whether this specific Premium account includes the Node.js application manager is **UNVERIFIED** until the user explicitly checks hPanel under `Websites > Manage > Advanced > Node.js`.
- **Cost `[VERIFIED FACT]`:** If supported and confirmed, **$0.00 / month additional cost** (covered by existing prepaid hosting). If unsupported, Hostinger Node.js cannot serve as the production CMS host without upgrading plans.

---

## 3. Production Cost Options Comparison (Presented Separately)

The three cost options are detailed below with updated operational statuses:

---

### Option 1: Development-Ready; Production CMS Hosting and Availability Not Yet Confirmed
*Configuration: Supabase Free + Local CMS (or Unverified Hostinger Node.js)*  
*Status: **Development-ready; production CMS hosting and availability not yet confirmed.***

> [!WARNING]
> **Operational Realities of Option 1:**
> - Supabase Free + local CMS is strictly a **zero-cost development configuration**. It must **not** be described as a confirmed, continuously operational production CMS.
> - A local CMS is accessible **only from the machine/environment running it** unless additional hosting and remote access arrangements are implemented.
> - Supabase Free's automatic 7-day inactivity pause **can interrupt CMS operations** without warning.

| Component | Provider / Tier | Monthly Cost | Operational Realities & Status |
| :--- | :--- | :--- | :--- |
| **Public Website** | Hostinger Premium (Static Export) | **$0.00** | Prepaid plan. Planned, subject to eventual deployment process. |
| **CMS Application** | Local Admin (`localhost:3001`) OR Hostinger Node.js | **$0.00** | Local development is confirmed ($0). Remote Hostinger Node.js is **UNVERIFIED** in hPanel. |
| **Database** | Supabase Free Tier | **$0.00** | 500 MB DB. **Subject to 7-day auto-pause if inactive.** Can interrupt CMS operations. Manual unpausing required. |
| **Media Storage** | Supabase Storage Free Tier | **$0.00** | 1 GB storage limit, 5 GB bandwidth. |
| **Total Monthly Cost** | | **$0.00 / month** | **Development-ready only.** Zero-cost remote production hosting and 24/7 availability are **not confirmed**. |

---

### Option 2: Supabase Pro + Verified Hostinger Node.js Hosting
*Configuration: Supabase Pro + Hostinger Node.js (Pending hPanel Verification)*  
*Status: **Production-capable pending Hostinger hPanel confirmation.***

| Component | Provider / Tier | Monthly Cost | Operational Realities & Status |
| :--- | :--- | :--- | :--- |
| **Public Website** | Hostinger Premium (Static Export) | **$0.00** | Prepaid plan. Planned, subject to eventual deployment process. |
| **CMS Application** | Hostinger Node.js (hPanel) | **$0.00** | Uses prepaid Hostinger plan (**Requires verification in hPanel** that Node.js is supported). |
| **Database** | Supabase Pro | **$25.00** | **Eliminates 7-day auto-pause.** 99.9% SLA, automated daily backups with 7-day PITR, 8GB DB. |
| **Media Storage** | Supabase Storage Pro | (Included) | 100 GB storage limit, 250 GB bandwidth. |
| **Total Monthly Cost** | | **$25.00 / month** | **Full database SLA and automated backups.** Valid only if Hostinger Node.js is verified in hPanel. |

---

### Option 3: Supabase Pro + Vercel Pro
*Configuration: Enterprise Serverless Stack*  
*Status: **Fully verified, commercially permitted production option.***

| Component | Provider / Tier | Monthly Cost | Operational Realities & Status |
| :--- | :--- | :--- | :--- |
| **Public Website** | Hostinger Premium (Static Export) | **$0.00** | Prepaid plan. Planned, subject to eventual deployment process. |
| **CMS Application** | Vercel Pro (Commercial Tier) | **$20.00 / user** | Fully licensed for commercial agency portals. 15s–60s serverless compute, preview deployments, global CDN. |
| **Database** | Supabase Pro | **$25.00** | **Eliminates 7-day auto-pause.** 99.9% SLA, automated daily backups with 7-day PITR, 8GB DB. |
| **Media Storage** | Supabase Storage Pro | (Included) | 100 GB storage limit, 250 GB bandwidth. |
| **Total Monthly Cost** | | **$45.00 / month** (per admin user) | **Commercial agency standard.** Highest reliability, zero server management, automated backups. |

---

## 4. Final Recommendation & Budget Alignment `[RECOMMENDATION]`

1. **For Phase 2 Implementation:**  
   Operate strictly under **Zero-Cost Local Development (`localhost:3001`)**:
   - CMS runs locally with a local PostgreSQL or Supabase Free database.
   - Zero recurring costs, zero commercial licensing ambiguities.
   - Confirmed development-ready.
2. **Prior to Commercial Production Launch (Phase 6):**  
   - If the user verifies that Hostinger hPanel supports Node.js on their plan, Option 2 ($25/mo) or Option 1 ($0/mo with manual unpausing) can be evaluated.
   - If Hostinger Node.js is not supported, Option 3 ($45/mo per seat) provides a commercially licensed production cloud deployment.
3. **Strict Guarantee:** Antigravity will not enable billing, purchase subscriptions, or incur paid usage without explicit written authorization.
