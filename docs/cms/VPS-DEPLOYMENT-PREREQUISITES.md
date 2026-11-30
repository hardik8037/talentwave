# Talentwave Digital — Hostinger KVM VPS Deployment Prerequisites (Payload CMS)

**Status:** Phase 1 Documentation Only (No Production Deployment Performed)  
**Target CMS Host:** `https://cms.talentwavedigital.com` (Hostinger KVM VPS)  
**Target Public Website:** `https://talentwavedigital.com` (Next.js Static Export on Hostinger Premium)  
**DNS, CDN & Edge Security:** Cloudflare  
**Media Object Storage:** Cloudflare R2 (`@payloadcms/storage-s3`)  

---

## 1. Why Hostinger KVM VPS Is Required for Payload CMS

- Payload CMS `3.94.2` executes inside a persistent Next.js `15.4.11` Node.js server (`next start`), runs Drizzle ORM PostgreSQL pools, and invokes native `sharp` binaries for image resizing and WebP/AVIF conversions.
- Hostinger Premium shared hosting (LiteSpeed + PHP `8.2`) lacks PostgreSQL and imposes shared RAM/process ceilings unsuitable for Payload builds and media processing.
- Public marketing pages (`talentwavedigital.com`) remain statically exported (`output: "export"`) on Hostinger Premium, while `cms.talentwavedigital.com` runs on a dedicated Hostinger KVM VPS.

---

## 2. Minimum VPS Hardware & OS Prerequisites

| Resource | Minimum Recommended | Notes |
| :--- | :--- | :--- |
| **Plan** | Hostinger **KVM 1** (1 vCPU, 4 GB RAM, 50 GB NVMe) or **KVM 2** | 4 GB RAM gives headroom for `next build`, Node.js runtime, PostgreSQL, and `sharp`. |
| **Operating System** | Ubuntu `24.04 LTS` (64-bit) | Long-term security patching and native Docker / systemd support. |
| **Swap File** | `2 GB` swapfile | Prevents OOM kills during Next.js production builds (`next build`). |
| **Node.js Runtime** | **Node.js `>=22.23.5` (or `24.x LTS`)** | Matches `payload@3.94.2` `engines.node` requirement (`^22.23.5 \|\| ^24.22.3 \|\| >=26.13.1`). |
| **Package Manager** | `npm` (`10.x+`, matching `cms/package-lock.json`) | Exact locked versions via `npm ci`. |

---

## 3. PostgreSQL Database Prerequisites

1. **PostgreSQL `16.x`** (either local on VPS bound strictly to `127.0.0.1:5432` or managed PostgreSQL).
2. Dedicated database and least-privilege role:
   - Database: `talentwave_payload` (or `talentwave_cms_prod` post-cutover)
   - Dedicated non-superuser application role with privileges scoped only to the Payload database.
3. **Production Migration Protocol:**
   - `PAYLOAD_DB_PUSH` **must remain `"false"`** in production (`cms/src/lib/env.ts` rejects `true` when `NODE_ENV="production"`).
   - Run `npx payload migrate` non-interactively during deployment before restarting the Node process.
4. **Automated Backups:**
   - Nightly `pg_dump --format=custom` cron job encrypted and uploaded to a private backup bucket (e.g., separate Cloudflare R2 backup bucket with retention lifecycle).

---

## 4. Process Supervision, Reverse Proxy & TLS Prerequisites

1. **Process Manager:** `systemd` service (or Docker Compose / PM2) running `npm run start` (`next start -p 3001`) under a dedicated unprivileged Linux user (`talentwave`), bound strictly to `127.0.0.1:3001`.
2. **Reverse Proxy:** **Nginx** or **Caddy** listening on `:80` / `:443` forwarding `cms.talentwavedigital.com` -> `http://127.0.0.1:3001` with:
   - `client_max_body_size 15M;` (supports media uploads safely)
   - `proxy_set_header X-Forwarded-For` / `X-Real-IP` / `X-Forwarded-Proto`
3. **VPS Firewall (`ufw`):**
   - Allow SSH (`22` — key-only auth, password login disabled, optional Fail2ban).
   - Allow `80` and `443` **only from Cloudflare IP ranges** (prevents direct origin IP bypass of Cloudflare WAF/Access).
   - Block public access to ports `3001` and `5432`.
4. **Origin TLS Certificate:** Cloudflare Origin CA certificate (or Let's Encrypt) installed in Nginx/Caddy so Cloudflare **SSL/TLS Full (Strict)** mode operates end-to-end.

---

## 5. Cloudflare DNS, R2 & Security Prerequisites

1. **DNS Records (Cloudflare):**
   - `A` record for `cms` -> `<VPS_PUBLIC_IP>` (**Proxied / Orange Cloud**).
   - `A` record for `@` & `www` -> Hostinger Premium IP (for static `talentwavedigital.com`).
2. **Cloudflare Cache Rules:**
   - Bypass edge cache for `cms.talentwavedigital.com/admin*` and `cms.talentwavedigital.com/api/*`.
3. **Cloudflare WAF & Rate Limiting:**
   - Rate-limit `POST /api/users/login`, `POST /api/users/forgot-password`, and `POST /api/contact`.
   - Optional **Cloudflare Zero Trust (Access)** policy protecting `/admin*` (restricting admin panel access to Owner and approved Team Member identities before hitting Next.js).
4. **Cloudflare R2 Storage:**
   - Create bucket `talentwave-media` in Cloudflare R2.
   - Generate scoped R2 API Token (**Object Read & Write** scoped strictly to `talentwave-media`).
   - Bind custom CDN subdomain (e.g., `https://media.talentwavedigital.com`) to the R2 bucket for public asset delivery.
   - Add R2 credentials only in the production VPS `.env` (never in Git or local development `.env`).

---

## 6. Production Environment Variable Checklist (VPS Only)

Required on the VPS (with `chmod 600` permissions, never committed):

- `NODE_ENV="production"`
- `NEXT_PUBLIC_CMS_URL="https://cms.talentwavedigital.com"`
- `NEXT_PUBLIC_SITE_URL="https://talentwavedigital.com"`
- `PAYLOAD_DATABASE_URL="postgresql://<prod_user>:<url_encoded_password>@127.0.0.1:5432/talentwave_payload?sslmode=disable"`
- `PAYLOAD_DB_PUSH="false"`
- `PAYLOAD_SECRET="<64-char hex via openssl rand -hex 32>"`
- `R2_ENABLED="true"`
- `R2_ACCOUNT_ID="<cloudflare_account_id>"`
- `R2_BUCKET="talentwave-media"`
- `R2_ENDPOINT="https://<cloudflare_account_id>.r2.cloudflarestorage.com"`
- `R2_ACCESS_KEY_ID="<r2_access_key_id>"`
- `R2_SECRET_ACCESS_KEY="<r2_secret_access_key>"`
- `R2_PUBLIC_URL="https://media.talentwavedigital.com"`
- *(Added in Phase 2/3)* `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_RECEIVER_EMAIL`, `GITHUB_DEPLOY_PAT`
