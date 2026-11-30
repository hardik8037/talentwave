# Quality Assurance Checklist

## Functional
- [ ] All navigation links work.
- [ ] All approved routes render.
- [ ] Dynamic slugs resolve correctly.
- [ ] Missing slugs show a proper not-found page.
- [ ] Contact form validates client and server side.
- [ ] Success and failure states are clear.
- [ ] CMS drafts are not publicly exposed.
- [ ] No placeholder links or dead buttons remain.

## Responsive
- [ ] Small mobile
- [ ] Large mobile
- [ ] Tablet portrait and landscape
- [ ] Laptop
- [ ] Wide desktop
- [ ] Navigation and forms work with touch.
- [ ] 3D composition has a deliberate mobile fallback.

## Accessibility
- [ ] Semantic landmarks and heading order.
- [ ] Keyboard navigation.
- [ ] Visible focus indicators.
- [ ] Form labels and understandable errors.
- [ ] Sufficient text contrast.
- [ ] Meaningful alt text.
- [ ] Decorative canvas hidden from assistive technology where appropriate.
- [ ] Reduced-motion preference supported.
- [ ] No hover-only essential interaction.

## 3D and motion
- [ ] Scene loads independently from page content.
- [ ] Loading fallback is attractive.
- [ ] WebGL unavailable fallback works.
- [ ] Reduced-motion mode disables nonessential motion.
- [ ] No scroll hijacking.
- [ ] No animation or event-listener leaks.
- [ ] DPR and effects are capped appropriately.
- [ ] Mobile performance is tested.

## SEO
- [ ] Unique title and description per page.
- [ ] Canonical URLs.
- [ ] Open Graph metadata.
- [ ] XML sitemap.
- [ ] robots.txt.
- [ ] Correct index/noindex behavior.
- [ ] Internal links are crawlable.
- [ ] Structured data is accurate.
- [ ] Images have appropriate alt text.

## Security and privacy
- [ ] No secrets in client bundle or repository.
- [ ] Server-side input validation.
- [ ] Spam/rate protection on forms.
- [ ] Safe handling of external URLs and user input.
- [ ] Privacy policy reflects actual data collection.
- [ ] Analytics and cookies follow applicable consent requirements.

## Commands
Use the scripts actually configured in `package.json`, typically:
- `npm run lint`
- `npx tsc --noEmit`
- `npm run test`
- `npm run build`
- `npx playwright test`

Do not claim a check passed unless it was executed successfully.
