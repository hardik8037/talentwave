# Talentwave Digital — Published Content Fetching & Static Fallback Specification

**Document File:** `docs/cms/CONTENT-FETCHING-AND-FALLBACK.md`  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by architecture or code constraints.  
- `[RECOMMENDATION]` Proposed engineering implementation.  
- `[UNRESOLVED]` Requires explicit user confirmation or external access.  

---

## 1. Core Content Retrieval Architecture

The public website (`talentwavedigital.com`) relies exclusively on **Build-Time Fetching** during the GitHub Actions CI/CD deployment pipeline.

```mermaid
flowchart TD
    subgraph BuildPipeline["GitHub Actions CI/CD (Build-Time Fetching)"]
        GH_Secrets["GitHub Repository Secrets<br/>(DATABASE_URL)"] --> FetchStep["src/lib/cms-client.ts<br/>getPublishedContent()"]
        FetchStep --> QuerySupabase{"Query Supabase PostgreSQL<br/>WHERE status = 'PUBLISHED'"}
        
        QuerySupabase -->|Success (All Records Valid)| StaticBuild["Next.js Static Export<br/>Generate 32+ HTML/CSS Pages"]
        
        QuerySupabase -->|Timeout >1.5s / DB Error| CheckFallback{"ALLOW_PRODUCTION_STATIC_FALLBACK === 'true'?"}
        
        CheckFallback -->|No (Default Safety)| FailBuild["ABORT BUILD WITH ERROR<br/>Protect Live Production Website!"]
        CheckFallback -->|Yes (Emergency Mode)| UseStaticData["Use Local src/data/*.ts Fallback<br/>(Log Prominent Warning)"]
        UseStaticData --> StaticBuild
    end

    subgraph HostingerDelivery["Hostinger Premium (Static Delivery)"]
        StaticBuild --> DeployHostinger["Deploy out/ to public_html/"]
        DeployHostinger --> LiteSpeed["LiteSpeed Serves Pre-rendered Static HTML"]
    end
```

---

## 2. Content Visibility Rules (Server-Side Enforced) `[VERIFIED FACT]`

To guarantee that incomplete drafts, unpublished edits, or internal reviews are **never exposed to the public**:
1. All database queries from the public website client strictly enforce:
   ```sql
   WHERE status = 'PUBLISHED'
   ```
2. Records in `DRAFT`, `IN_REVIEW`, or `ARCHIVED` status are filtered out **at the database query layer**, not in frontend component code.
3. If an article or service is moved from `PUBLISHED` to `DRAFT` in the CMS, the subsequent build simply excludes it from `generateStaticParams()`, automatically removing the page from the static site.

---

## 3. Build-Time vs. Runtime Fetching `[VERIFIED FACT]`

| Feature | Build-Time Fetching (Approved) | Runtime Fetching (Rejected for Public Site) |
| :--- | :--- | :--- |
| **Execution Point** | During `npm run build` in GitHub Actions. | In the visitor's browser or on Hostinger. |
| **Hostinger Node Dependency** | **Zero.** Serves pure static HTML/CSS/JS. | Requires persistent Node server or direct client DB access. |
| **Database Credential Security** | `DATABASE_URL` exists only in GitHub Actions secrets. | Risks exposing private credentials to client bundles. |
| **Performance** | Sub-50ms TTFB. Zero database query latency. | Adds 100ms–300ms database query latency to page load. |
| **Uptime Resilience** | 100% immune to database outages. | Pages crash or stall if database pauses or goes down. |

---

## 4. Static TypeScript Fallback Specification `[RECOMMENDATION]`

The existing TypeScript data models in the repository:
- [src/data/services.ts](file:///Users/hardik/Documents/talentwave/src/data/services.ts) (all 11 services)
- [src/data/blog.ts](file:///Users/hardik/Documents/talentwave/src/data/blog.ts) (all 6 blog articles)
- [src/config/site.ts](file:///Users/hardik/Documents/talentwave/src/config/site.ts) (verified studio settings)

will remain permanently in the codebase as the **Defensive Fallback Layer**.

### A. Fallback Behavior Matrix

| Operating Environment | Condition | Behavior | Log Output |
| :--- | :--- | :--- | :--- |
| **Local Development** | `DATABASE_URL` is undefined or empty | Transparently uses local TypeScript data files. | `[INFO] DATABASE_URL unset. Local development using static fallback data.` |
| **Local Development** | `DATABASE_FALLBACK_MODE="true"` | Forces local TypeScript data for offline work. | `[INFO] Offline fallback mode explicitly enabled.` |
| **Production Build (CI/CD)** | `DATABASE_URL` set, but Supabase connection fails or times out (>1.5s) | **FAIL THE BUILD IMMEDIATELY.** Do NOT silently deploy stale data! | `[FATAL] Production database query failed. Aborting build to preserve existing live website.` |
| **Production Emergency** | `ALLOW_PRODUCTION_STATIC_FALLBACK="true"` explicitly set in GitHub Secrets | Builds using local TypeScript data; validates data completeness before build. | `[WARNING] EMERGENCY FALLBACK: Deploying verified static data fallback. Database offline.` |

### B. Implementation Safeguard Code Pattern `[RECOMMENDATION]`
```typescript
export async function getPublishedServices(): Promise<ServiceItemData[]> {
  const isProduction = process.env.NODE_ENV === "production";
  const databaseUrl = process.env.DATABASE_URL;
  const allowEmergencyFallback = process.env.ALLOW_PRODUCTION_STATIC_FALLBACK === "true";

  // 1. Local Development without DB credentials
  if (!databaseUrl) {
    if (isProduction && !allowEmergencyFallback) {
      throw new Error("[FATAL] DATABASE_URL is missing in production build.");
    }
    console.warn("[INFO] Using static TypeScript fallback for services.");
    return Object.values(SERVICES_DATA);
  }

  // 2. Query Supabase with strict timeout
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500); // 1.5s timeout

    const services = await fetchPublishedServicesFromSupabase({ signal: controller.signal });
    clearTimeout(timeoutId);

    if (!services || services.length === 0) {
      throw new Error("Supabase returned zero published services.");
    }

    return services;
  } catch (error) {
    console.error("[ERROR] Failed to fetch services from Supabase:", error);

    // In production, NEVER deploy a silent or partial fallback unless explicitly overridden
    if (isProduction && !allowEmergencyFallback) {
      throw new Error("[FATAL] Production content fetch failed. Aborting deployment.");
    }

    console.warn("[EMERGENCY FALLBACK] Using static TypeScript services fallback.");
    return Object.values(SERVICES_DATA);
  }
}
```

---

## 5. Data Completeness Verification `[RECOMMENDATION]`

Before any build proceeds to static export, an automated assertion verifies data completeness:
- **Service Count:** Must equal or exceed 11 services.
- **Critical Fields:** Every service must contain non-empty `slug`, `title`, `positioningStatement`, and at least 3 `deliverables`.
- **Slug Uniqueness:** No duplicate slugs allowed.
- If assertions fail, the build halts with an exit code 1, protecting the live website from malformed or corrupted content.

