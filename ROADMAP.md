# Development Roadmap

Build in milestones. Do not start all pages simultaneously.

## Milestone 0 — Repository discovery and planning
Tasks:
- Inspect existing files, package manager and git status.
- Read all project documentation.
- Confirm framework and dependency compatibility.
- Produce architecture decisions and task breakdown.
- Identify missing brand assets and content.

Acceptance:
- No files overwritten before inspection.
- Architecture and milestone plan documented.
- Dependencies and versions justified.

## Milestone 1 — Foundation
Tasks:
- Create/verify Next.js App Router TypeScript project.
- Configure Tailwind and design tokens.
- Add fonts, global styles and metadata defaults.
- Set up route groups, shared layout and error/not-found pages.
- Configure lint, type-check and test scripts.

Acceptance:
- App runs locally.
- Lint, type-check and production build pass.
- Responsive shell works.
- No unnecessary dependencies.

## Milestone 2 — Creative direction and 3D proof of concept
Tasks:
- Present three original 3D art directions.
- Select one with rationale.
- Define geometry, materials, lighting, camera and interaction.
- Build isolated proof of concept.
- Add loading, fallback and reduced-motion behavior.

Acceptance:
- Owner approves concept.
- Scene works on desktop and mobile fallback.
- No console errors or hydration issues.
- Basic performance measurements recorded.

## Milestone 3 — Homepage
Tasks:
- Navigation and footer.
- Hero composition and 3D scene.
- Agency introduction.
- Services overview.
- Selected work.
- Process.
- Testimonials (approved only).
- Insights preview.
- Contact CTA.

Acceptance:
- Complete responsive homepage.
- Primary conversion paths work.
- No fabricated proof or metrics.
- Visual design matches approved system.

## Milestone 4 — Reusable page templates
Tasks:
- Services index and service detail template.
- Portfolio listing and project detail template.
- Case-study listing and detail template.
- About, process, contact and consultation pages.
- Blog listing and article template.
- Legal pages.

Acceptance:
- All routes render correctly.
- Dynamic slugs, metadata and not-found behavior work.
- No industry pages.
- Content is unique and editable where appropriate.

## Milestone 5 — CMS and integrations
Tasks:
- Configure Sanity schemas and queries.
- Add preview/draft handling if required.
- Implement contact form validation and server endpoint.
- Configure email provider and spam controls.
- Add booking destination or integration once supplied.
- Add analytics only after consent/privacy requirements are decided.

Acceptance:
- CMS content appears on the correct pages.
- Form success/error states work.
- Secrets remain server-side.
- Spam protection and privacy disclosures are in place.

## Milestone 6 — Quality and launch
Tasks:
- Run CodeRabbit review.
- Fix valid findings.
- Run unit/component and Playwright tests.
- Check keyboard, screen reader basics and reduced motion.
- Test mobile/tablet/desktop.
- Verify metadata, sitemap, robots and structured data.
- Measure Core Web Vitals and 3D performance.
- Configure production environment and deploy.

Acceptance:
- Build and tests pass.
- No critical/high security issues remain.
- Forms and navigation verified.
- SEO and accessibility checks completed.
- Deployment and rollback approach documented.

## Release rule
Do not proceed to the next milestone if the current milestone has unresolved blockers. Record accepted trade-offs explicitly.
