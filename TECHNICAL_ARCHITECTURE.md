# Technical Architecture

## Recommended stack
- Next.js App Router
- React 19-compatible version supported by the selected Next.js release
- TypeScript
- Tailwind CSS
- Three.js
- React Three Fiber v9 and Drei
- GSAP and ScrollTrigger
- Optional Lenis for smooth scrolling, only after accessibility and browser testing
- Sanity CMS
- React Hook Form + Zod
- Resend for inquiry notifications
- Playwright for end-to-end tests
- Vercel hosting

Pin compatible dependency versions and verify peer dependencies at installation time. Do not blindly upgrade major versions.

## Rendering strategy
- Use Server Components by default.
- Use static generation or ISR for public content pages where possible.
- Use dynamic rendering only when genuinely required.
- Use client components for forms, interactive navigation, animation and WebGL.
- Load the 3D hero dynamically and independently from the main page content.
- Keep primary heading, description and CTA in accessible HTML, not embedded in the canvas.

## Suggested routes
- `/`
- `/about`
- `/services`
- `/services/[slug]`
- `/work`
- `/case-studies`
- `/case-studies/[slug]`
- `/our-process`
- `/blog`
- `/blog/[slug]`
- `/contact`
- `/book-consultation`
- `/privacy-policy`
- `/terms`

## Suggested source structure
```text
src/
  app/
    (site)/
      page.tsx
      about/page.tsx
      services/page.tsx
      services/[slug]/page.tsx
      work/page.tsx
      case-studies/page.tsx
      case-studies/[slug]/page.tsx
      our-process/page.tsx
      blog/page.tsx
      blog/[slug]/page.tsx
      contact/page.tsx
      book-consultation/page.tsx
    api/
      contact/route.ts
    layout.tsx
    globals.css
  components/
    navigation/
    footer/
    sections/
    ui/
  features/
    contact/
    services/
    projects/
    blog/
  three/
    scenes/
    components/
    materials/
    shaders/
  lib/
    sanity/
    seo/
    validation/
  data/
  types/
```

## Data and CMS
- Store editable marketing content in Sanity.
- Keep site-wide navigation, design tokens and static configuration in code.
- Generate typed content queries where practical.
- Validate slugs and handle missing content with proper not-found pages.
- Do not put secrets in client-side code.

## Contact form
- Validate on both client and server using Zod.
- Add spam protection and sensible rate limiting.
- Send notifications through Resend or an approved email provider.
- Store submissions only if there is a clear business requirement and privacy policy.
- Never expose provider API keys in the browser.

## SEO
- Unique metadata per route.
- Canonical URLs.
- Open Graph and social metadata.
- XML sitemap and robots.txt.
- Structured data only when accurate and applicable.
- Descriptive image alt text.
- Semantic headings and crawlable internal links.

## Performance
- Use `next/image` for raster images where appropriate.
- Optimize and compress 3D assets.
- Lazy-load non-critical scenes and media.
- Avoid unnecessary client-side JavaScript.
- Avoid layout shifts.
- Measure Core Web Vitals on real pages and devices.
