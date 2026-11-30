# Design System — Talentwave Digital

## Creative direction
Minimalist, premium, experimental and technology-forward. The website should feel art-directed, not assembled from a generic template.

## Color tokens
| Token | Hex | Usage |
|---|---|---|
| `--color-black` | `#08090B` | Main dark canvas |
| `--color-cyan` | `#0CC0FD` | Primary accent, CTA, key highlights |
| `--color-violet` | `#3B0A6B` | Selective depth, lighting and accent |
| `--color-surface` | `#15171C` | Elevated dark surfaces |
| `--color-white` | `#FFFFFF` | Primary text on dark |
| `--color-muted` | `#A5ABB4` | Secondary text on dark |
| `--color-light-bg` | `#F5F7F8` | Optional light sections |
| `--color-dark-text` | `#101318` | Text on light backgrounds |

The 60/30/10 split is a visual composition guideline, not a literal per-pixel rule. Prioritize readability and contrast over the ratio.

## Typography
- Display/headings: Space Grotesk
- Body/UI: Inter
- Use a restrained type scale with strong contrast between display headings and body copy.
- Avoid oversized headings that wrap awkwardly on small screens.
- Use fluid typography with `clamp()` where appropriate.

## Layout
- Use a consistent max-width container and spacing scale.
- Desktop: generous horizontal gutters and whitespace.
- Tablet: simplify complex compositions.
- Mobile: prioritize content and controls; avoid forcing desktop compositions into narrow screens.
- Use a grid only when it improves scanning or storytelling.

## Components
- Navigation: minimal, sticky only if it improves usability.
- Buttons: clear primary and secondary variants; visible hover, focus, pressed and disabled states.
- Cards: use selectively; prefer editorial rows and large visual project previews where suitable.
- Forms: clear labels, validation messages and success/error feedback.
- Footer: concise navigation, contact CTA and legal links.

## Motion
- Motion should communicate hierarchy, depth or state.
- Use short UI transitions and more deliberate motion for the hero.
- Avoid animating every element on scroll.
- Respect `prefers-reduced-motion`.
- Ensure keyboard and touch users are not disadvantaged by hover-only behavior.

## 3D visual language
- No waves, liquid waves, generic spheres or particle globes.
- Explore sculptural geometry, architectural forms, impossible structures, kinetic assemblies or other original visual metaphors.
- Use cyan as the dominant light/accent and violet as selective secondary illumination.
- Keep the headline and CTA readable over the composition.
- Art direction must be approved before detailed implementation.

## Accessibility
- Maintain WCAG-friendly contrast.
- Never use color alone to communicate state.
- Provide visible keyboard focus.
- Provide descriptive alt text for meaningful images.
- Decorative imagery and canvases must not create noisy screen-reader output.
