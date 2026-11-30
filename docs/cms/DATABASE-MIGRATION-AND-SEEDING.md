# Talentwave Digital — Database Migration Safety & Content Seeding Specification

**Document File:** `docs/cms/DATABASE-MIGRATION-AND-SEEDING.md`  
**Version:** 1.2.0  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by code or platform documentation.  
- `[RECOMMENDATION]` Proposed engineering implementation.  
- `[UNRESOLVED]` Requires explicit user confirmation or external access.  

---

## 1. Development vs. Production Migration Standards `[VERIFIED FACT]`

> [!CRITICAL]
> **Production Safety Rule `[VERIFIED FACT]`:**  
> - **NEVER** run `npx prisma migrate dev` against the production database. `migrate dev` is an interactive command designed strictly for development; if it detects schema drift, it can prompt to reset the database, which will immediately drop all production tables and destroy live data.
> - **NEVER** use `npx prisma db push` as the production migration mechanism. `db push` bypasses version-controlled migration files and does not track migration history.

### The Required Command Protocol:
1. **Development & Schema Evolution (Local / Staging):**
   ```bash
   npx prisma migrate dev --name <migration_name>
   ```
   - Analyzes changes in `cms/prisma/schema.prisma`.
   - Generates a new, timestamped SQL migration file in `cms/prisma/migrations/YYYYMMDDHHMMSS_migration_name/migration.sql`.
   - Executes the migration on the development database.
   - Updates the Prisma Client.
2. **Production Migration Deployment:**
   ```bash
   npx prisma migrate deploy
   ```
   - Reads pending, unapplied migration files committed to Git.
   - Applies the migrations sequentially to the production PostgreSQL database.
   - Records execution status in the `_prisma_migrations` audit table.
   - Operates non-interactively and fails safely if a migration script has conflicts.

---

## 2. Pre-Migration Backup Protocol & Verification `[RECOMMENDATION]`

Before any production migration is executed:
1. **Binary Database Snapshot:**
   ```bash
   pg_dump "$DIRECT_URL" \
     --format=custom \
     --no-owner \
     --no-privileges \
     --file="backup_pre_migration_$(date +%Y%m%d_%H%M%S).dump"
   ```
2. **Verification of Backup File:**
   Ensure the output file is non-empty (`ls -lh backup_pre_migration_*.dump`) and verify table contents can be read via `pg_restore -l`.
3. **Restoration Command (Emergency Recovery):**
   ```bash
   pg_restore --clean --if-exists --no-owner -d "$DIRECT_URL" backup_pre_migration_*.dump
   ```

---

## 3. Verified Content Migration Inventory `[VERIFIED FACT]`

An exhaustive verification of the actual repository source files was conducted:

### A. 11 Service Pages ([src/data/services.ts](file:///Users/hardik/Documents/talentwave/src/data/services.ts)) `[VERIFIED FACT]`
The repository defines exactly **11 services** in `SERVICES_DATA`:
1. `performance-marketing`
2. `google-ads`
3. `meta-ads`
4. `seo-search-growth`
5. `web-development`
6. `branding-identity`
7. `content-marketing`
8. `video-marketing`
9. `ai-workflow-automation`
10. `email-whatsapp-marketing`
11. `social-media-marketing`

All 11 services are currently live on the public website and will be seeded with `status: PUBLISHED`.

### B. 6 Blog Articles ([src/data/blog.ts](file:///Users/hardik/Documents/talentwave/src/data/blog.ts)) `[VERIFIED FACT]`
The repository defines exactly **6 blog articles** in `BLOG_ARTICLES`:
1. `seo-technical-authority-architecture` (`isPublished: true, isDraft: true`) -> Seeded as **`status: PUBLISHED`** (active on public site via `getAllPublishedArticles()`).
2. `performance-economics-cac-paid-acquisition` (`isPublished: true, isDraft: true`) -> Seeded as **`status: PUBLISHED`**.
3. `nextjs-creative-engineering-high-performance` (`isPublished: true, isDraft: true`) -> Seeded as **`status: PUBLISHED`**.
4. `autonomous-marketing-workflows-ai` (`isPublished: true, isDraft: true`) -> Seeded as **`status: PUBLISHED`**.
5. `brand-positioning-over-presence` (`isPublished: true, isDraft: true`) -> Seeded as **`status: PUBLISHED`**.
6. `internal-market-architecture-draft-only` (`isPublished: false, isDraft: true`) -> Seeded as **`status: DRAFT`** (strictly excluded from public queries).

### C. Exact Source of Blog Categories `[VERIFIED FACT]`
In `src/data/blog.ts` lines 10–19:
```typescript
export const BLOG_CATEGORIES = [
  "All Articles",
  "Digital Marketing",
  "SEO",
  "Performance Marketing",
  "Social Media",
  "Branding & Creative",
  "Web Development",
  "AI & Automation",
] as const;
```
- **Total Array Items:** 8 items.
- **Content Categories vs. UI Filters:**
  - `"All Articles"` is a **frontend filter tab**, not an assignable article category (`category: Exclude<BlogCategory, "All Articles">`).
  - The actual distinct content categories that articles belong to are **7 categories**:
    1. `Digital Marketing`
    2. `SEO`
    3. `Performance Marketing`
    4. `Social Media`
    5. `Branding & Creative`
    6. `Web Development`
    7. `AI & Automation`
  - In the database, the `blog_categories` table will store the 7 actual categories. `"All Articles"` is handled on the client UI as the "view all" state.

### D. 1 Site Settings Record ([src/config/site.ts](file:///Users/hardik/Documents/talentwave/src/config/site.ts)) `[VERIFIED FACT]`
Stores verified contact info (`phone: 9099720922`, `email: talentwaveagencyltd@gmail.com`, `address: 112 - Bhagwatinagar Society...`), Google Maps destination URL, verified socials (Instagram, Facebook, LinkedIn), and studio availability (`Available for New Projects`).

---

## 4. Idempotent Seeding Architecture (`cms/prisma/seed.ts`) `[RECOMMENDATION]`

The seed script utilizes Prisma `upsert` keyed on unique `slug`:
- **If record does NOT exist:** Inserts the complete record with all nested relations (`challenges`, `deliverables`, `processSteps`, `whyReasons`, `faqs`, `sections`).
- **If record ALREADY exists:** Updates non-destructive structural fields and **preserves existing production content edits and current status**.
- Can be executed multiple times safely without producing duplicate records.

---

## 5. Post-Migration Verification Assertions `[RECOMMENDATION]`

After migration and seeding execute, an automated verification script runs:
- [ ] Exactly **11 service records** exist in `services`.
- [ ] Exactly **6 blog post records** exist in `blog_posts` (5 `PUBLISHED`, 1 `DRAFT`).
- [ ] Exactly **7 distinct content categories** exist in `blog_categories`.
- [ ] Site settings record exists with verified contact and social information.
- [ ] Nested integrity: every service contains valid associated `challenges`, `deliverables`, `processSteps` (exactly 5 steps), and `faqs`.
- [ ] Zero unhandled foreign key constraints or orphan records.
