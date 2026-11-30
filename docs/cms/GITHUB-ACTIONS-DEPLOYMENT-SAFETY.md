# Talentwave Digital — GitHub Actions Publishing & Deployment Safety Specification

**Document File:** `docs/cms/GITHUB-ACTIONS-DEPLOYMENT-SAFETY.md`  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by GitHub Actions / Hostinger standards.  
- `[RECOMMENDATION]` Proposed engineering implementation.  
- `[UNRESOLVED]` Requires explicit user confirmation or external access.  

---

## 1. Publishing Lifecycle & Role Boundaries

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client Editor (ROLE_CLIENT)
    actor Owner as Agency Owner (ROLE_OWNER)
    participant CMS as cms.talentwavedigital.com (Vercel)
    participant DB as Supabase PostgreSQL
    participant GH as GitHub Actions CI/CD
    participant Hostinger as Hostinger Premium (public_html/)

    Client->>CMS: Edits copy, saves draft
    Note over CMS: Status = DRAFT
    Client->>CMS: Clicks "Submit for Approval"
    Note over CMS: Status = IN_REVIEW
    Note over Client: CLIENT cannot trigger deployment or publish live!
    
    Owner->>CMS: Reviews diff & preview
    Owner->>CMS: Clicks "Approve & Publish"
    Note over CMS: Status = PUBLISHED
    
    CMS->>DB: Updates record to status = 'PUBLISHED'
    CMS->>GH: POST /repos/.../dispatches (repository_dispatch)
    Note over GH: Authenticated with fine-grained GitHub PAT
    
    GH->>GH: Concurrency check: single active deployment
    GH->>DB: Fetches records WHERE status = 'PUBLISHED'
    GH->>GH: npm run build (Static Export to out/)
    GH->>GH: Automated verification: checks index.html & 11 service pages
    
    GH->>Hostinger: Deploys out/ to staging folder (public_html_staging/)
    GH->>Hostinger: Verifies upload integrity & swaps files to public_html/
    Hostinger-->>Owner: Deployment Success! Public website updated.
```

---

## 2. Webhook Security & Event Authentication `[RECOMMENDATION]`

The trigger event from the CMS to GitHub Actions must be cryptographically secured:
1. **Endpoint:** GitHub Repository Dispatch API (`POST https://api.github.com/repos/hardik8037/talentwave/dispatches`).
2. **Authentication:** Authenticated via a fine-grained GitHub Personal Access Token (PAT) with restricted `contents: write` scope, stored strictly in Vercel environment variables as `GITHUB_DEPLOY_PAT`.
3. **Payload Structure:**
   ```json
   {
     "event_type": "cms_publish",
     "client_payload": {
       "entity": "service",
       "slug": "google-ads",
       "triggeredBy": "owner@talentwavedigital.com",
       "timestamp": "2026-11-22T19:00:00Z"
     }
   }
   ```
4. **Replay & Rate Limiting Protection:**
   - The CMS enforces a debounce grace period (30 seconds) so multiple rapid edits in the CMS don't trigger 10 redundant simultaneous builds.
   - GitHub Actions concurrency control queues or cancels superseded runs.

---

## 3. GitHub Actions Secrets Inventory `[RECOMMENDATION]`

The following secrets will be stored in GitHub Repository Settings (`Settings > Secrets and variables > Actions`):

| Secret Name | Purpose | Protection Rule |
| :--- | :--- | :--- |
| **`DATABASE_URL`** | Pooled Supabase connection (Port 6543) used during `npm run build` to query published records. | Masked in CI/CD logs; never exposed to browser. |
| **`SUPABASE_SERVICE_ROLE_KEY`** | Administrative key to bypass RLS for build-time fetching. | Never included in frontend code bundles. |
| **`HOSTINGER_SSH_HOST`** | Hostinger server IP or hostname for secure deployment. | Hidden from public repositories. |
| **`HOSTINGER_SSH_USER`** | Hostinger SSH / SFTP deployment username. | Hidden from public repositories. |
| **`HOSTINGER_SSH_KEY`** | Private SSH key for automated, passwordless deployment. | Encrypted; zero passphrase in plaintext. |
| **`CMS_REVALIDATE_SECRET`** | Shared secret token to verify publishing dispatch origin. | 64-char cryptographically random string. |

> [!CRITICAL]
> **Zero Credential Exposure Rule `[VERIFIED FACT]`:**  
> Secrets will **never** be written to source code, committed files, build logs, public environment variables, or frontend JavaScript bundles.

---

## 4. Deployment Safety & Zero-Downtime Release Staging `[RECOMMENDATION]`

To guarantee that the live website is **never left broken, blank, or partially overwritten**:

### A. GitHub Actions Concurrency Control
```yaml
concurrency:
  group: production-deployment
  cancel-in-progress: false # Queues builds sequentially to prevent race conditions
```

### B. Safe Staging Directory Deployment Flow
Rather than directly streaming files over the active `public_html/` folder while visitors are browsing:
1. **Step 1: Staged Upload:** Files from `out/` are uploaded to a staging directory on Hostinger:
   `/home/[USER]/domains/talentwavedigital.com/public_html_staging/`
2. **Step 2: Pre-Release Verification:** An automated script on the runner verifies that:
   - `public_html_staging/index.html` exists and is non-empty (>5KB).
   - `public_html_staging/404.html` exists.
   - All 11 service directories exist and contain `index.html`.
3. **Step 3: Atomic Release Swap:**
   Once verified, the contents are synced or swapped to `public_html/` via `rsync -av --delete`:
   ```bash
   rsync -avz --delete public_html_staging/ public_html/
   ```
4. **Step 4: Rollback Mechanism:**
   If the build fails, the staging upload fails, or verification checks fail:
   - The deployment halts immediately.
   - The active `public_html/` directory is **never touched**.
   - GitHub Actions notifies the Owner via email/Discord webhook.
   - The previously working website remains 100% online.

