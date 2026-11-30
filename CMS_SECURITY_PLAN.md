# Talentwave Digital — Custom CMS Security Architecture & Plan

**Document Version:** 1.1.0  
**Status:** Validated Specification  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by code or standard.  
- `[RECOMMENDATION]` Proposed engineering implementation.  

---

## 1. Security Overview & Core Threat Model

The Custom CMS (`cms.talentwavedigital.com`) manages public agency content, SEO metadata, and prospective client inquiries for Talentwave Digital. A defense-in-depth security model is enforced across all layers.

---

## 2. Authentication & Credential Architecture

### A. Password Hashing with Argon2id `[RECOMMENDATION]`
- **Algorithm:** **Argon2id** (winner of the Password Hashing Competition; resistant to GPU cracking and side-channel attacks).
- **Implementation:** `@node-rs/argon2` (prebuilt WebAssembly/native bindings optimized for Node.js and Vercel serverless environments).
- **Parameters:**
  - Memory Cost: `65536` KiB (64 MiB)
  - Time Cost: `3` iterations
  - Parallelism: `4` threads
- **Policy:** Plaintext passwords are never logged, transmitted in query parameters, or cached.

### B. Session Lifecycle `[RECOMMENDATION]`
- **Token Format:** Cryptographically signed, encrypted JSON Web Tokens (JWT).
- **Cookie Flags:**
  - `HttpOnly: true` (Prevents client-side JavaScript access / XSS token exfiltration).
  - `Secure: true` (Transmitted strictly over HTTPS).
  - `SameSite: "Lax"` (Protects against CSRF while allowing seamless top-level navigation).
  - `Path: "/"`
- **Lifespan:** 7 days with sliding-window expiration (refreshed on authenticated requests).
- **Revocation & Logout:** Calling `/api/auth/logout` clears the cookie and increments the user's `tokenVersion` in PostgreSQL, instantly invalidating all existing JWTs for that user across all devices.

### C. Password Recovery `[RECOMMENDATION]`
- Secure, time-limited (1-hour) password reset token generated using `crypto.randomBytes(32)`.
- Hashed using SHA-256 before storage in the `password_resets` table (plaintext token is sent via email using Resend, never stored in DB).
- Token is single-use and invalidated immediately upon successful password change.

---

## 3. Role-Based Access Control (RBAC) & Publishing Authority

### A. Role Matrix & Publishing Rules `[RECOMMENDATION]`

| Permission / Action | Owner (`ROLE_OWNER`) | Client (`ROLE_CLIENT`) | Enforcement Mechanism |
| :--- | :---: | :---: | :--- |
| **User & Account Management** | ✅ Full Access | ❌ Denied | Route guard + Server Action check |
| **System Settings (Phone, Address, Socials)** | ✅ Full Access | ❌ Denied | Server-side role check |
| **Audit Logs & Security History** | ✅ Full Access | ❌ Denied | Server-side role check |
| **11 Service Pages Editing** | ✅ Full Access | ✅ Permitted (Draft / In Review) | Server-side role check |
| **Blog Articles & Categories** | ✅ Full Access | ✅ Permitted (Draft / In Review) | Server-side role check |
| **Media Library Uploads** | ✅ Full Access | ✅ Permitted | File validation + upload auth |
| **Inquiry Leads Pipeline** | ✅ Full Access | ✅ View & Update Status | Server-side role check |
| **Direct Publishing Authority** | ✅ **Full Authority** | ❌ **Submit for Review Only** | Server-side status transition check |

> [!IMPORTANT]
> **Client Publishing Boundary:** By default, CLIENT users **cannot directly publish to the live public website**. They can edit content in `DRAFT` status and transition it to `IN_REVIEW` ("Submit for Approval"). Only the OWNER can approve and transition content to `PUBLISHED`.  
> *(Optional: An explicit boolean flag `canPublish: Boolean @default(false)` on the User model allows the Owner to grant direct publishing rights to trusted client accounts if desired).*

### B. Defense-in-Depth Authorization `[RECOMMENDATION]`
Authorization is **never** enforced solely via client-side UI toggles or Next.js edge middleware. Every Server Action, API endpoint, and data mutation executes an explicit server-side role check:
```typescript
const session = await getSession();
if (!session || session.user.role !== "OWNER") {
  throw new Error("403 Forbidden: Insufficient administrative privileges.");
}
```

---

## 4. Serverless Rate Limiting & Brute-Force Protection `[RECOMMENDATION]`

Because the CMS runs in a serverless environment on Vercel where multiple stateless lambda functions execute concurrently, traditional in-memory rate limiting fails.

### Database-Backed Token Bucket:
- Utilizes an `inquiry_rate_limits` table in Supabase PostgreSQL:
  - `ipAddress` (String)
  - `endpoint` (String, e.g. `"/api/auth/login"`)
  - `attempts` (Int)
  - `windowStart` (DateTime)
- **Rule for `/login`:** Maximum **5 failed login attempts per 15-minute window** per IP address. Exceeding the threshold returns `429 Too Many Requests` with a `Retry-After` header.

---

## 5. Input Validation, CSRF & Injection Prevention `[RECOMMENDATION]`

1. **Zod Schema Validation:** Every input payload across API routes and Server Actions is validated through strict Zod schemas before database processing.
2. **SQL Injection Protection:** Handled natively by Prisma ORM using parameterized SQL queries. Raw SQL execution (`$queryRawUnsafe`) is strictly prohibited.
3. **CSRF Protection:** Next.js Server Actions enforce automatic Origin and Host header validation. NextAuth/Auth.js handles CSRF tokens for credentials login.
4. **Cross-Site Scripting (XSS) Prevention:** Content from the Tiptap visual editor is sanitized using DOMPurify before storage. Raw HTML rendering (`dangerouslySetInnerHTML`) is strictly forbidden across all CMS and public components.

---

## 6. Secure Media Upload Validation `[RECOMMENDATION]`

1. **MIME-Type Whitelisting:** Only `image/jpeg`, `image/png`, `image/webp`, `image/avif`, `image/svg+xml`.
2. **Magic Byte Verification:** File headers are inspected to verify true MIME types and prevent extension spoofing.
3. **File Size Enforcement:** Hard limit of **5 MB** per file.
4. **SVG Sanitization:** SVG files are parsed and stripped of any `<script>`, `onload`, or foreign object attributes.
5. **Storage Isolation:** Files are uploaded to Supabase Storage with unique random UUID filenames, completely isolated from application code execution.

---

## 7. Audit Logging & Security Accountability `[RECOMMENDATION]`

All state modifications generate an immutable record in `audit_logs`:
- `userId`: Identifier of the authenticated user performing the action.
- `action`: `CREATE`, `UPDATE`, `DELETE`, `STATUS_CHANGE`, `LOGIN`, `MEDIA_UPLOAD`.
- `entityType`: `SERVICE`, `BLOG_POST`, `SITE_SETTING`, `MEDIA`, `LEAD`.
- `entityId`: Identifier of the modified record.
- `details`: JSON payload of changed attributes (excluding passwords or sensitive tokens).
- `ipAddress`: Client IP for forensic tracking.
- `createdAt`: ISO 8601 timestamp.

---

## 8. Environment Variable Protection `[VERIFIED FACT]`

- Secrets (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `REVALIDATION_SECRET`) are never prefixed with `NEXT_PUBLIC_`.
- Server-side environment variables are strictly inaccessible to client-side bundles and are excluded from version control via `.gitignore`.
