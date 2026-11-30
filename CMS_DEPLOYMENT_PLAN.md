# Talentwave Digital — Custom CMS Deployment & Infrastructure Plan

**Document Version:** 1.1.0  
**Status:** Validated Specification  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by infrastructure or provider terms.  
- `[RECOMMENDATION]` Proposed engineering implementation.  
- `[UNRESOLVED]` Requires explicit user confirmation or external access.  

---

## 1. Hosting Architecture Overview

The Talentwave Digital ecosystem spans two specialized hosting environments unified under the `talentwavedigital.com` domain:

1. **Public Website (`talentwavedigital.com`):** Hosted on **Hostinger Premium**. Currently running legacy WordPress on LiteSpeed `[VERIFIED FACT]`. Will serve the new Next.js 15 site with zero-downtime static fallback `[RECOMMENDATION]`.
2. **Custom CMS (`cms.talentwavedigital.com`):** Deployed on **Vercel** serverless platform `[RECOMMENDATION]`.
3. **Database & Storage:** Hosted on **Supabase Managed Cloud** (PostgreSQL + Supabase Storage) `[RECOMMENDATION]`.
4. **DNS Authority:** Managed directly in **Hostinger DNS Zone Management** `[VERIFIED FACT]`.

```mermaid
flowchart TD
    subgraph HostingerDNS["Hostinger DNS Zone (talentwavedigital.com) [VERIFIED FACT]"]
        Apex["@ (Apex) & www A Record -> Hostinger Shared IP"]
        CMS_CNAME["cms CNAME Record -> cname.vercel-dns.com [RECOMMENDATION]"]
    end

    subgraph HostingerPremium["Hostinger Premium Hosting [VERIFIED FACT]"]
        PublicApp["Public Website: https://talentwavedigital.com<br/>Currently: WordPress / PHP 8.2 / LiteSpeed [VERIFIED FACT]<br/>Target: Next.js 15 SSG + Fallback [RECOMMENDATION]"]
    end

    subgraph VercelCloud["Vercel Cloud Platform [RECOMMENDATION]"]
        CMSApp["Custom CMS: https://cms.talentwavedigital.com<br/>Next.js 15 App Router + Server Actions"]
    end

    subgraph SupabasePlatform["Supabase Cloud Platform [RECOMMENDATION]"]
        DB[(Supabase PostgreSQL<br/>Supavisor Pooler Port 6543)]
        StorageBucket["Supabase Storage<br/>talentwave-media CDN"]
    end

    Apex --> PublicApp
    CMS_CNAME --> CMSApp
    CMSApp --> DB
    CMSApp --> StorageBucket
    PublicApp -.-> DB
    PublicApp -.-> StorageBucket
```

---

## 2. Hostinger DNS Zone Configuration `[RECOMMENDATION]`

To route `cms.talentwavedigital.com` to Vercel while keeping `talentwavedigital.com` on Hostinger:

| Type | Name / Host | Target / Value | TTL | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `@` (Apex) | `[Hostinger Shared IP]` | `14400` | Points public site to Hostinger |
| **CNAME** | `www` | `talentwavedigital.com` | `14400` | Points www to apex |
| **CNAME** | `cms` | **`cname.vercel-dns.com`** | `3600` | **Routes CMS subdomain to Vercel** |

### SSL Provisioning:
- **`talentwavedigital.com`:** Managed automatically by Hostinger SSL (Let's Encrypt / Sectigo).
- **`cms.talentwavedigital.com`:** Managed automatically by Vercel SSL (Let's Encrypt with auto-renewal).

---

## 3. Environment Variables Specification `[RECOMMENDATION]`

### A. Custom CMS (`cms/` on Vercel)
```bash
# 1. Database Connections (Supabase)
# Pooled connection string (Port 6543) for Vercel serverless functions:
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"

# Direct connection string (Port 5432) for Prisma CLI schema migrations:
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"

# 2. Authentication & Security
AUTH_SECRET="[CRYPTOGRAPHICALLY_RANDOM_64_CHAR_HEX_STRING]"
NEXTAUTH_URL="https://cms.talentwavedigital.com"

# 3. Supabase Storage & Client
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="[SUPABASE_ANON_KEY]"
SUPABASE_SERVICE_ROLE_KEY="[SUPABASE_SERVICE_ROLE_KEY]"
SUPABASE_STORAGE_BUCKET="talentwave-media"

# 4. Public Site Synchronization
PUBLIC_WEBSITE_URL="https://talentwavedigital.com"
REVALIDATION_SECRET="[CRYPTOGRAPHICALLY_RANDOM_32_CHAR_STRING]"
```

### B. Public Website (Root on Hostinger Premium)
```bash
# Optional direct connection to read published content (falls back to local data if unset)
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"

# Secret token to authorize incoming cache revalidation calls from Vercel CMS
REVALIDATION_SECRET="[SAME_RANDOM_32_CHAR_STRING_AS_ABOVE]"

# Contact Form Email Dispatch
RESEND_API_KEY="[OPTIONAL_RESEND_KEY]"
CONTACT_RECEIVER_EMAIL="talentwaveagencyltd@gmail.com"
```

---

## 4. Realistic Commercial Cost SLA & Tier Validations `[VERIFIED FACT]`

A rigorous review of provider terms establishes the realistic commercial operating costs:

| Provider | Plan / Tier | Limitations & SLA Realities | Realistic Monthly Cost |
| :--- | :--- | :--- | :--- |
| **Hostinger** | Premium Web Hosting | Shared hosting on LiteSpeed. Plan is active. | **$0.00** (Prepaid) |
| **Supabase** | Free vs Pro | **Critical Free-Tier Limit:** Projects automatically pause after **7 days of inactivity**. Client CMS will experience timeouts if inactive. **Pro tier ($25/mo)** eliminates pausing and includes daily backups. | **$0.00** (Testing)<br/>**$25.00** (Commercial SLA) |
| **Vercel** | Hobby vs Pro | Hobby is for non-commercial use. Commercial agency use technically requires **Pro ($20/user/mo)**. Single admin can pilot on Hobby. | **$0.00** (Pilot)<br/>**$20.00** (Commercial SLA) |
| **Let's Encrypt** | Free SSL | Unlimited automated renewals on Hostinger and Vercel. | **$0.00** |

> [!IMPORTANT]
> **Cost Summary:**
> - **Pilot / Staging Cost:** **$0.00 / month** (with active monitoring to prevent Supabase 7-day auto-pause).
> - **Recommended Production Commercial SLA:** **$25.00 – $45.00 / month** to guarantee zero database pausing, daily automated backups, and commercial Vercel terms.

---

## 5. Backup, Disaster Recovery & High-Availability Strategy `[RECOMMENDATION]`

1. **Automated Daily Snapshots:** Included with Supabase Pro (7-day retention).
2. **Independent Disaster Recovery (Zero-Cost Fail-Safe):** A nightly GitHub Action runs `pg_dump` and uploads an encrypted database backup to private cloud storage.
3. **Zero-Downtime Public Site Isolation:**
   - If Supabase experiences an outage, `talentwavedigital.com` **remains 100% online**, serving cached pages and falling back to local static data ([src/data/services.ts](file:///Users/hardik/Documents/talentwave/src/data/services.ts), [src/data/blog.ts](file:///Users/hardik/Documents/talentwave/src/data/blog.ts)).
4. **Emergency Rollback Procedure:**
   - Since public website source files are maintained in Git, redeploying the static public site takes under 60 seconds.
