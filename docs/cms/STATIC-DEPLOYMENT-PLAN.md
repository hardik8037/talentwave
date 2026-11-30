# Talentwave Digital — Static Next.js Deployment Specification (Hostinger Premium)

**Document File:** `docs/cms/STATIC-DEPLOYMENT-PLAN.md`  
**Version:** 1.3.0  
**Classification System Applied:**  
- `[VERIFIED FACT]` Confirmed by Next.js documentation or code audit.  
- `[RECOMMENDATION]` Proposed engineering implementation.  
- `[UNRESOLVED]` Requires explicit user confirmation or post-deployment measurement.  

---

## 1. Overview & Performance Targets

The public website at `https://talentwavedigital.com` will be compiled as static HTML, CSS, client-side JavaScript, and pre-rendered assets using Next.js Static Export (`output: "export"`), and deployed to **Hostinger Premium shared hosting** inside `public_html/`.

LiteSpeed Web Server will serve the pre-rendered static assets directly, with the following **engineering performance targets `[RECOMMENDATION]`**:
- **Target TTFB:** Low-latency Time to First Byte targeting sub-100ms on fast networks, subject to actual post-deployment measurement.
- **Target Core Web Vitals:** Targeting optimal LCP, CLS, and INP scores across desktop and mobile, requiring verification via Lighthouse and Chrome UX Report after production launch.
- **Reliability:** Zero server-side Node.js memory leaks, cold starts, or daemon crashes on Hostinger.
- **Resilience:** The public website remains 100% online even during database maintenance or external API outages.

---

## 2. Next.js Static Export Configuration Specification

### A. Location & Required Configuration `[RECOMMENDATION]`
The configuration will be applied in `next.config.ts` (currently untouched):

```typescript
import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Required for static HTML export
  output: "export",
  
  // Ensures directory-based routing (e.g. out/about/index.html) for LiteSpeed
  trailingSlash: true,
  
  // Static export cannot run server-side image optimization (_next/image)
  images: {
    unoptimized: true,
  },

  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  outputFileTracingRoot: path.resolve(__dirname),
};

export default nextConfig;
```

### B. Compatibility Audit of Existing Application `[VERIFIED FACT]`
A code-level compatibility audit was performed across all routes and components in `src/`:

| Component / Route | Compatibility Status | Required Action / Adjustment |
| :--- | :---: | :--- |
| **Homepage (`src/app/page.tsx`)** | Compatible | None. 3D WebGL canvas runs entirely client-side via `dynamic(..., { ssr: false })`. |
| **About (`src/app/about/page.tsx`)** | Compatible | None. Pure static Server Component. |
| **Services Index (`src/app/services/page.tsx`)** | Compatible | None. Pure static Server Component. |
| **Service Dynamic Slugs (`src/app/services/[slug]/page.tsx`)** | **Compatible** | Already implements `generateStaticParams()` mapping all 11 services. |
| **Blog Index (`src/app/blog/page.tsx`)** | Compatible | None. Pure static Server Component. |
| **Blog Dynamic Slugs (`src/app/blog/[slug]/page.tsx`)** | **Compatible** | Already implements `generateStaticParams()` mapping all articles. |
| **Contact Form (`src/app/contact/page.tsx`)** | Compatible | Interactive Client Component works statically; submission destination updates to serverless endpoint. |
| **Contact API Route (`src/app/api/contact/route.ts`)** | **INCOMPATIBLE WITH EXPORT** | **Next.js static export does not support Route Handlers.** The API route must be hosted externally (on the CMS domain or serverless function); see [CONTACT-FORM-ARCHITECTURE.md](file:///Users/hardik/Documents/talentwave/docs/cms/CONTACT-FORM-ARCHITECTURE.md). |
| **Next/Image Optimization** | **Requires Flag** | Must configure `images: { unoptimized: true }` because Next.js image resizer requires a running Node.js server. |
| **Next/Font Integration** | Compatible | `next/font/google` downloads and inlines CSS at build time with zero server runtime dependency. |

---

## 3. Dynamic Route Generation (`generateStaticParams`) `[VERIFIED FACT]`

Dynamic routes are statically generated at build time by querying published records from Supabase PostgreSQL (or local static fallback):

### 11 Service Routes (`/services/[slug]`):
```typescript
export async function generateStaticParams() {
  const services = await getPublishedServices();
  return services.map((service) => ({
    slug: service.slug,
  }));
}
```
Generates 11 static directories:
- `out/services/performance-marketing/index.html`
- `out/services/google-ads/index.html`
- `out/services/meta-ads/index.html`
- `out/services/seo-search-growth/index.html`
- `out/services/web-development/index.html`
- `out/services/branding-identity/index.html`
- `out/services/content-marketing/index.html`
- `out/services/video-marketing/index.html`
- `out/services/ai-workflow-automation/index.html`
- `out/services/email-whatsapp-marketing/index.html`
- `out/services/social-media-marketing/index.html`

### Blog Article Routes (`/blog/[slug]`):
```typescript
export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  return articles.map((article) => ({
    slug: article.slug,
  }));
}
```
Generates directories for all published articles (e.g. `out/blog/seo-technical-authority-architecture/index.html`).

---

## 4. Expected Build Output Structure `[VERIFIED FACT]`

When `npm run build` executes with `output: "export"`, Next.js creates the `out/` directory:

```text
out/
├── index.html                           # Homepage (3D WebGL Canvas + Hero + Sections)
├── 404.html                             # Custom 404 Error page
├── robots.txt                           # Search crawler directives
├── sitemap.xml                          # XML sitemap with all published routes
├── about/
│   └── index.html                       # About page
├── contact/
│   └── index.html                       # Contact page & inquiry form
├── services/
│   ├── index.html                       # Services overview page
│   ├── performance-marketing/index.html # Service detail page
│   ├── google-ads/index.html            # Service detail page
│   └── [9 more service directories]/index.html
├── blog/
│   ├── index.html                       # Blog listing & categories
│   └── [published article directories]/index.html
├── privacy-policy/
│   └── index.html                       # Privacy policy page
├── terms/
│   └── index.html                       # Terms page
├── _next/
│   ├── static/
│   │   ├── chunks/                      # JavaScript bundles (React, Three.js, Lucide)
│   │   ├── css/                         # Tailwind CSS v4 compiled stylesheets
│   │   └── media/                       # Static fonts and media
└── images/                              # Static public assets (TW logo, stage-0 fallback webp)
```

### Uploading to Hostinger `public_html/` `[RECOMMENDATION]`:
The compiled contents of `out/` (NOT the `out/` folder itself, but its interior files) are mirrored into Hostinger's `/home/[USER]/domains/talentwavedigital.com/public_html/`.

---

## 5. Routing, Trailing Slashes & 404 Handling (LiteSpeed) `[RECOMMENDATION]`

### A. Trailing Slash Consistency
- `trailingSlash: true` ensures that every route produces a folder with an `index.html` file (e.g. `/services/google-ads/index.html`).
- LiteSpeed natively serves directory indexes without internal redirects or URL flickering.
- Canonical URLs in `<head>` always include the trailing slash to prevent duplicate content indexing by Google:
  ```html
  <link rel="canonical" href="https://talentwavedigital.com/services/google-ads/" />
  ```

### B. LiteSpeed 404 Error Handling
In Hostinger `public_html/`, an `.htaccess` configuration directs 404 traffic to the pre-rendered Next.js error page:
```apache
# Custom 404 error page
ErrorDocument 404 /404.html

# Enforce HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

### C. WordPress Legacy URL 301 Redirect Mapping
To preserve SEO equity when replacing the existing WordPress site, legacy WordPress URLs are redirected in `.htaccess`:
```apache
# Legacy WordPress to Next.js 301 Redirects
Redirect 301 /sample-page/ /about/
Redirect 301 /contact-us/ /contact/
Redirect 301 /services/seo/ /services/seo-search-growth/
```

---

## 6. Images, Fonts & Media Asset Delivery `[VERIFIED FACT]`

1. **Local Static Images:** Stored in `public/images/` and copied verbatim to `out/images/`. Handled by `next/image` with `unoptimized: true`.
2. **Supabase Storage Media URLs:** Stored in Supabase CDN (`https://[PROJECT-REF].supabase.co/storage/v1/object/public/talentwave-media/...`). Handled by `next/image` without server-side proxying.
3. **Typography:** `Space Grotesk`, `Inter`, and `Instrument Serif` are bundled at build time via `next/font/google`. Font files are hashed, placed in `out/_next/static/media/`, and inlined in the HTML header with `font-display: swap`. Zero external runtime font downloads.
