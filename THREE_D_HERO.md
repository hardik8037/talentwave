# 3D Hero — Creative and Technical Brief

## Objective
Create a visually unforgettable, original 3D hero for Talentwave Digital. It should feel like a premium interactive art installation, not a stock WebGL demo.

## Explicit exclusions
Do not use:
- Waves or liquid waves
- A simple floating sphere
- Generic particle globes
- A basic rotating logo
- A collection of generic floating marketing icons
- A template-like decorative object with no art direction

## Explore concepts
Develop at least three genuinely different concepts before implementation. Possible territories:
1. Digital Monument — sculptural architectural geometry, bold silhouette and reflective surfaces.
2. Gravity Playground — a carefully composed assembly of objects with believable spatial relationships and motion.
3. Impossible Space — surreal architectural structures and perspective.
4. Creative Machine — an original kinetic mechanism or assembly.

These are starting territories, not instructions to copy a reference. Present moodboards or visual references, explain the metaphor and recommend one concept.

## Required design specification before coding
Document:
- Core visual metaphor and brand connection
- Main silhouette and composition
- Object/geometry list
- Materials and shader approach
- Lighting setup
- Camera framing and movement
- Idle animation
- Pointer interaction
- Scroll interaction
- Loading and transition behavior
- Mobile adaptation
- Reduced-motion fallback
- Performance budget

## Technical approach
- React Three Fiber v9 + Drei + Three.js.
- Use custom geometry or optimized GLB/GLTF assets as appropriate.
- Use GSAP for coordinated camera or scroll choreography when needed.
- Avoid unnecessary post-processing.
- Keep DOM text and CTAs outside the canvas.
- Dynamically load the scene; display a designed poster/fallback while loading.
- Avoid blocking page interaction while the scene initializes.

## Interaction requirements
- Subtle idle movement; no distracting perpetual motion.
- Pointer interaction should be restrained and work with touch alternatives.
- Scroll choreography must not hijack native scrolling.
- The scene must not obscure navigation, headline or CTAs.
- Respect `prefers-reduced-motion`.

## Performance and resilience
- Cap device pixel ratio.
- Use compressed textures and geometry where appropriate.
- Limit draw calls, lights and expensive shader operations.
- Clean up event listeners, animation frames and GPU resources.
- Provide a static fallback if WebGL is unavailable or reduced motion is requested.
- Test on low/mid-range mobile devices.
- Do not report performance claims without measurement.

## Acceptance criteria
- The concept is original and approved before production implementation.
- Looks compelling at common desktop sizes.
- Has an intentional tablet/mobile treatment.
- Text remains readable and controls remain usable.
- No console errors, memory leaks or hydration warnings.
- Fallback and reduced-motion experiences work.
- Loading the 3D scene does not prevent the page from becoming usable.
