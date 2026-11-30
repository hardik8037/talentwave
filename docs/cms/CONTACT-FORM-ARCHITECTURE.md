# Talentwave Digital — Contact Form Serverless Backend Architecture

**Document File:** `docs/cms/CONTACT-FORM-ARCHITECTURE.md`  
**Version:** 1.3.0  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by code or technical limitation.  
- `[RECOMMENDATION]` Proposed engineering implementation.  
- `[UNRESOLVED]` Requires explicit user confirmation or live integration testing.  

---

## 1. Problem Statement & Functional Requirements

The existing Next.js project contains a robust server-side contact route at `src/app/api/contact/route.ts` `[VERIFIED FACT]`. It implements:
- Server-side field validation (Name, Phone, Email, Company, Service, Budget, Message).
- Honeypot bot protection (silently drops automated spam submissions).
- Resend email delivery to `talentwaveagencyltd@gmail.com`.
- Webhook dispatch support.
- Structured server-side logging.

> [!CRITICAL]
> **Static Export Constraint `[VERIFIED FACT]`:**  
> When the public website is compiled with `output: "export"` for Hostinger Premium static hosting, **Next.js static export cannot execute server-side Route Handlers**. Next.js throws a build error if a Route Handler exists in an exported project, and LiteSpeed static hosting cannot execute Node.js routes.

### Strict Scope Safeguard:
The proposed serverless endpoint is an architectural design to be implemented in the CMS. **The existing contact form in `src/app/contact/` and the server route `src/app/api/contact/route.ts` remain completely untouched in the repository during this pre-approval task.** Full functional parity will only be claimed after the replacement has been implemented and verified in end-to-end testing.

---

## 2. Serverless Endpoint Architecture (`https://cms.talentwavedigital.com/api/contact`)

```mermaid
sequenceDiagram
    autonumber
    actor Visitor as Prospective Client
    participant Form as talentwavedigital.com/contact (Static Form)
    participant API as cms.talentwavedigital.com/api/contact (Serverless)
    participant Resend as Resend Email Service
    participant DB as Supabase PostgreSQL (inquiry_leads)

    Visitor->>Form: Submits inquiry form
    Form->>API: POST https://cms.talentwavedigital.com/api/contact (JSON)
    Note over API: 1. CORS check (Browser signal only)<br/>2. Safe IP Extraction (Trusted proxy header)<br/>3. Rate Limit (Max 5/hr/IP)<br/>4. Payload Size Limit (Max 10 KB)<br/>5. Honeypot Trap (Silent drop if populated)<br/>6. Strict Zod Validation
    API->>DB: prisma.inquiryLead.create({ status: 'NEW' })
    API->>Resend: POST https://api.resend.com/emails (Inquiry Notification)
    Resend-->>API: 200 OK (Email Dispatched)
    API-->>Form: 200 OK { success: true, message: "Inquiry received." }
    Form-->>Visitor: Displays success state without full page reload
```

---

## 3. Security Architecture & Threat Defense `[RECOMMENDATION]`

### A. Critical Security Principle: CORS is NOT Authentication `[VERIFIED FACT]`
> [!WARNING]
> **CORS is Not an Access Control Boundary `[VERIFIED FACT]`:**  
> CORS (`Cross-Origin Resource Sharing`) is strictly a browser-enforced mechanism that prevents unauthorized websites from reading responses via client-side JavaScript. **CORS does NOT stop automated scripts, curl commands, Postman, or malicious botnets from making direct HTTP POST requests to the endpoint.**  
> Therefore, the endpoint must enforce **independent, rigorous server-side defenses**.

### B. Defense-in-Depth Implementation Specifications:

1. **Safe IP Identification & Rate Limiting `[RECOMMENDATION]`:**
   - *Spoofing Risk:* Malicious clients can forge the `X-Forwarded-For` header by prepending arbitrary IP addresses.
   - *Safe Extraction:* The endpoint must extract the client IP strictly from the **trusted reverse proxy header** provided by the hosting platform (e.g. `x-real-ip`, Vercel's `x-vercel-forwarded-for`, or the rightmost untrusted IP in `x-forwarded-for`).
   - *Rate Limit Policy:* Enforced via a database token bucket in Supabase (`inquiry_rate_limits` table) allowing a maximum of **5 submissions per hour per verified IP**. Excess requests receive `HTTP 429 Too Many Requests`.

2. **Payload Size Capping `[RECOMMENDATION]`:**
   - The endpoint strictly caps incoming request bodies at **10 KB**. Oversized requests are rejected immediately with `HTTP 413 Payload Too Large`, preventing memory exhaustion and denial-of-service attempts.

3. **Honeypot Anti-Bot Trap `[RECOMMENDATION]`:**
   - An invisible form field (`website_hp`) is included in the static form.
   - Human users cannot see or fill this field. Automated scrapers fill all fields.
   - If `website_hp` contains any text, the endpoint logs the attempt and returns a simulated `200 OK` success response without executing email dispatch or database writes.

4. **Strict Server-Side Input Validation (Zod) `[RECOMMENDATION]`:**
   ```typescript
   import { z } from "zod";

   export const ContactFormSchema = z.object({
     name: z.string().trim().min(2, "Full name must be at least 2 characters").max(150),
     phone: z.string().trim().min(7, "Phone number is required (minimum 7 digits)").max(20),
     email: z.string().trim().email("Invalid work email address format").optional().or(z.literal("")),
     company: z.string().trim().max(150).optional(),
     service: z.string().trim().min(2, "Please select a service"),
     budget: z.string().trim().max(100).optional(),
     message: z.string().trim().min(10, "Project details must be at least 10 characters").max(3000),
     website_hp: z.string().max(0).optional(), // Honeypot must be empty
   });
   ```

5. **Database Buffering & Resend Failure Handling `[RECOMMENDATION]`:**
   - Inquiries are recorded in Supabase `inquiry_leads` with `status: 'NEW'` first.
   - If Resend email delivery encounters a temporary failure or rate limit, the lead is preserved in the database and flagged for manual notification in the CMS dashboard.

6. **Secret Isolation `[VERIFIED FACT]`:**
   - `RESEND_API_KEY`, `DATABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` reside exclusively in serverless environment variables.
   - The public static website bundle contains **zero API secrets, zero database credentials, and zero email tokens**.
