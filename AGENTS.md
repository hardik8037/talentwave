# Agent Instructions — Talentwave Digital

These instructions apply to every AI coding agent working in this repository.

## 1. Mission
Build a premium, minimal, high-performance website for Talentwave Digital. The defining experience is an original, visually striking interactive 3D hero. The site must remain usable, accessible, fast and SEO-friendly.

## 2. Mandatory workflow
1. Inspect the existing repository before changing anything.
2. Read the relevant project documentation before implementation.
3. Plan the task and list files expected to change.
4. Implement one milestone or clearly bounded task at a time.
5. Run relevant lint, type-check, build and tests.
6. Summarize changes, test results, known issues and next steps.
7. Never claim a test passed unless it was actually run.

## 3. Technical standards
- Use Next.js App Router, React and TypeScript.
- Prefer Server Components by default. Add `"use client"` only for real client-side interaction, browser APIs, animation or WebGL.
- Keep the 3D scene isolated in client components and dynamically load it where appropriate.
- Use Tailwind CSS and shared design tokens. Avoid scattered hard-coded values.
- Use semantic HTML, accessible names, keyboard support and visible focus states.
- Use reusable components and typed content models.
- Avoid unnecessary dependencies and overlapping animation libraries.
- Do not add a separate Express server unless a documented requirement justifies it.
- Do not add Redux or a database without a demonstrated need.
- Keep secrets in environment variables. Never commit `.env` files or API keys.

## 4. Brand rules
- Near-black: `#08090B`
- Electric cyan: `#0CC0FD`
- Deep violet: `#3B0A6B`
- Palette proportion is a visual guideline: 60% black family, 30% cyan, 10% violet.
- Use white and muted neutrals for legible text; the 60/30/10 ratio is not a restriction on accessible text colors.
- Display font: Space Grotesk. Body/UI font: Inter.
- Design must be minimal, confident, spacious and editorial.
- No generic agency-template appearance, excessive cards, gratuitous gradients or constant motion.

## 5. 3D hero rules
- Do not use waves, liquid waves, basic floating spheres or generic particle globes as the hero concept.
- Do not settle for a simple decorative object.
- Explore original art direction before coding: silhouette, composition, materials, lighting, camera, motion and interaction.
- The 3D should support the brand message, not obscure the headline or calls to action.
- Provide a non-WebGL fallback and reduced-motion experience.
- Optimize model size, draw calls, texture sizes, DPR and post-processing.
- Never block the whole page waiting for the 3D scene.

## 6. Content integrity
- Do not invent clients, testimonials, certifications, awards, project outcomes, performance figures or years of experience.
- Use clearly marked placeholders where business facts have not been supplied.
- Do not publish filler text or duplicate service copy.
- Do not create industry pages. The approved sitemap excludes them.

## 7. Code quality
- Use descriptive names and small, focused components.
- Avoid `any`; define types.
- Handle loading, empty, error and success states.
- Keep animation cleanup correct; avoid leaked listeners, RAF loops or ScrollTrigger instances.
- Avoid layout shifts and hydration errors.
- Do not suppress TypeScript, ESLint or hydration errors to hide defects.
- Do not rewrite unrelated files.

## 8. Definition of done
A task is complete only when:
- Requirements and acceptance criteria are met.
- Lint and type-check pass.
- Relevant tests pass.
- Build succeeds when applicable.
- Responsive behavior is checked.
- Accessibility and reduced-motion behavior are considered.
- Documentation is updated if architecture or setup changes.
- The agent reports exactly what was and was not verified.
