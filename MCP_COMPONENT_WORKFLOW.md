# MCP & UI COMPONENT WORKFLOW
## Talentwave Digital — Component Discovery, Integration & Management

## 1. Purpose

This document defines how AI coding agents discover, evaluate, integrate and maintain reusable UI components through MCP servers, component registries, CLI tools and approved component libraries.

The objective is to accelerate website development without compromising:

- Design consistency
- Code quality
- Accessibility
- Performance
- Responsiveness
- Maintainability
- Project architecture

The component ecosystem must support the Talentwave Digital design system and the existing Next.js, React, TypeScript and Tailwind CSS v4 architecture.

This document establishes the permanent workflow. Actual MCP configuration and installation must follow the project owner's approval.

---

## 2. Component Ecosystem

The following component sources should be evaluated.

### 2.1 21st.dev

Website: https://21st.dev/

Purpose:
- Discover community-built UI components.
- Explore modern website sections.
- Find creative layouts and interactive elements.
- Accelerate development of visually distinctive components.

Preferred use cases:
- Hero sections
- Navigation
- Creative cards
- Service sections
- Portfolio layouts
- Animated typography
- CTA sections
- Interactive elements

Integration requirements:
- Investigate official MCP availability and setup.
- Verify Antigravity compatibility.
- Identify component installation and retrieval methods.
- Verify source dependencies and licensing.
- Adapt components to the Talentwave design system.

### 2.2 shadcn/ui

Website: https://ui.shadcn.com/

Purpose:
Provide the reusable UI foundation.

Preferred use cases:
- Buttons
- Forms
- Dialogs
- Dropdown menus
- Navigation menus
- Accordions
- Tabs
- Tooltips
- Select controls
- Accessible UI primitives

Integration requirements:
- Evaluate the official shadcn MCP server.
- Evaluate registry support.
- Verify Tailwind CSS v4 compatibility.
- Verify React and Next.js compatibility.
- Understand the CLI-based installation process.
- Keep installed components inside the project's component architecture.

### 2.3 Magic UI

Website: https://magicui.design/

Purpose:
Provide carefully selected animated and interactive components.

Preferred use cases:
- Animated text
- Marquee sections
- Interactive buttons
- Background effects
- Animated cards
- Scroll-based visual effects
- Subtle transitions

Integration requirements:
- Investigate MCP availability separately from CLI and registry support.
- Check animation dependencies.
- Verify reduced-motion support.
- Evaluate performance on mobile.
- Avoid adding unnecessary animation dependencies.

### 2.4 Aceternity UI

Website: https://ui.aceternity.com/

Purpose:
Provide visually expressive components and interaction patterns.

Preferred use cases:
- Bento grids
- Spotlight cards
- Creative layouts
- Hover interactions
- Scroll effects
- Text effects
- Distinctive visual sections

Integration requirements:
- Verify the official installation method.
- Check MCP or registry availability.
- Verify React and Tailwind compatibility.
- Review component dependencies.
- Adapt visual styling to Talentwave's brand.

### 2.5 Additional component sources

Agents may discover other component libraries when they offer a meaningful advantage.

However:
- Prefer established and maintained sources.
- Verify the source and licensing.
- Avoid adding multiple libraries that provide the same functionality.
- Do not introduce a new library without documenting its purpose and dependencies.

---

## 3. MCP Integration Strategy

MCP should act as a component discovery and development interface for AI agents.

Potential capabilities include:

1. Searching component libraries.
2. Retrieving component documentation.
3. Inspecting installation instructions.
4. Accessing component examples.
5. Discovering component dependencies.
6. Retrieving component source where supported.
7. Helping agents integrate approved components.

Important distinction:

MCP, component registries and CLI tools are different integration mechanisms.

An available CLI or registry does not automatically mean that the library provides an MCP server.

Agents must verify the actual capabilities of each integration.

### MCP configuration requirements

Before connecting an MCP server, verify:

- Official server source
- Supported transport
- Configuration format
- Authentication requirements
- Required permissions
- Runtime requirements
- Antigravity compatibility
- Roo Code tool availability
- Connection verification method
- Security considerations

Use official documentation and avoid unverified configuration examples.

Never expose API keys, OAuth tokens or other credentials in project documentation or source control.

Do not overwrite existing MCP configuration.

---

## 4. Talentwave Digital Design System

Every selected component must follow:

| Design element | Value |
|---|---|
| Primary background | #08090B |
| Cyan accent | #0CC0FD |
| Deep purple | #3B0A6B |
| Heading font | Space Grotesk |
| Body font | Inter |

### Design principles

- Premium dark aesthetic.
- Minimalist and editorial composition.
- Strong typography.
- Consistent spacing.
- Restrained use of cyan and purple.
- Purposeful animation.
- Clear visual hierarchy.
- Responsive layouts.
- Accessible contrast.

Components must be adapted to the project's design tokens.

Do not blindly copy the default appearance of a component library.

Avoid:
- Generic agency templates.
- Liquid and wave-based hero designs.
- Floating spheres.
- Generic particle globes.
- Rotating logos.
- Excessive gradients.
- Unnecessary glassmorphism.
- Excessive animation.
- Visually repetitive sections.

---

## 5. Component Discovery Workflow

Before creating a new component, agents should search the approved component sources.

### Step 1 — Identify the requirement

Understand:
- Which page needs the component?
- What purpose does it serve?
- What behavior is required?
- Is a similar component already available in the repository?

### Step 2 — Search component sources

Search the available MCP servers, registries and official libraries.

Prioritize:
1. Existing project components.
2. Approved shadcn/ui components.
3. 21st.dev.
4. Magic UI.
5. Aceternity UI.
6. Other verified sources when necessary.

### Step 3 — Compare alternatives

For major website sections, identify at least three suitable alternatives where available.

Evaluate:
- Visual quality
- Brand compatibility
- Functionality
- Responsiveness
- Accessibility
- Performance
- Dependencies
- Customization effort
- Maintenance

### Step 4 — Review source and dependencies

Before selecting a component:
- Inspect its source code.
- Identify client-side requirements.
- Check React compatibility.
- Check Tailwind compatibility.
- Check external dependencies.
- Review animation behavior.
- Review licensing and usage conditions.

### Step 5 — Obtain approval

For major sections or new dependencies, submit the candidates and recommendations to the project owner.

Do not install or copy components when approval is required and has not been given.

### Step 6 — Integrate the approved component

After approval:
- Adapt the component to the design system.
- Use reusable variants.
- Follow the existing folder structure.
- Avoid unnecessary dependencies.
- Keep component responsibilities clear.

### Step 7 — Validate

Run:
- Lint
- Type-check
- Relevant tests
- Responsive checks
- Accessibility checks
- Production build when appropriate

Review the final component before marking the task complete.

---

## 6. Component Architecture

Use the existing project architecture. The following is the proposed organization:

```text
src/
  components/
    ui/
      buttons/
      cards/
      inputs/
      dialogs/
      navigation/

    layout/
      header/
      footer/
      containers/

    sections/
      hero/
      services/
      about/
      portfolio/
      testimonials/
      process/
      contact/

    animations/
      text/
      scroll/
      transitions/

    3d/
      scenes/
      models/
      materials/
      fallbacks/

    forms/
      contact/
      consultation/
```

Do not create duplicate components when an existing reusable implementation already exists.

Do not place all imported components in a single large file.

---

## 7. Component Quality Standards

### Code quality
- TypeScript wherever applicable.
- Clear component names.
- Reusable props and variants.
- Minimal duplication.
- No unnecessary dependencies.
- No unused code.
- No suppressed errors.

### Accessibility
- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Accessible labels.
- Appropriate ARIA attributes.
- Sufficient contrast.
- Reduced-motion support.

### Responsive design
Test:
- Small mobile
- Large mobile
- Tablet
- Laptop
- Desktop
- Wide desktop

### Performance
- Avoid unnecessary client-side JavaScript.
- Avoid oversized animations.
- Lazy-load heavy components when appropriate.
- Optimize images.
- Avoid layout shifts.
- Keep 3D scenes isolated.
- Provide static fallbacks for WebGL experiences.

---

## 8. Animation and 3D Component Rules

Use animation libraries only when the visual or interaction requirement justifies them.

Preferred technologies:
- GSAP
- Framer Motion or Motion, if approved
- Three.js
- React Three Fiber
- Drei

Do not add overlapping animation libraries without a clear reason.

### 3D requirements
- Isolate WebGL code.
- Load scenes dynamically.
- Keep page content independent of WebGL.
- Provide fallback visuals.
- Respect reduced motion.
- Optimize for mobile.
- Measure performance.

Do not use generic 3D components merely to fill empty space.

The custom hero concept must follow THREE_D_HERO.md and receive owner approval.

---

## 9. Dependency Management

Before installing a component:
1. Check whether the dependency already exists.
2. Verify package maintenance and source.
3. Check peer dependency requirements.
4. Verify compatibility with installed React and Next.js versions.
5. Verify Tailwind CSS v4 compatibility.
6. Check for duplicate functionality.
7. Document why the dependency is necessary.

Do not upgrade core dependencies as a side effect of installing a UI component.

Keep React and React DOM aligned.

---

## 10. Agent Responsibilities

### GSD
- Plan component-related milestones.
- Define acceptance criteria.
- Identify dependencies and blockers.
- Track approval status.

### Roo Code
- Search component sources.
- Inspect component implementations.
- Integrate approved components.
- Adapt components to project conventions.
- Run validation.

### Ralph Loop
- Perform bounded component implementation tasks.
- Use measurable acceptance criteria.
- Stop when the iteration limit is reached.

### CodeRabbit
- Review component changes.
- Check accessibility.
- Identify performance issues.
- Review dependencies and maintainability.
- Identify regressions.

No agent may bypass project-owner approval requirements.

---

## 11. Approval Policy

### Approval required
Obtain project-owner approval before:
- Adding a new component library.
- Adding a new MCP server.
- Changing MCP configuration.
- Adding significant dependencies.
- Replacing an existing design-system component.
- Introducing a major animation or 3D dependency.
- Changing the global design system.

### May proceed under an approved task
Agents may:
- Search existing components.
- Inspect documentation.
- Compare candidates.
- Inspect current dependencies.
- Recommend alternatives.
- Prepare implementation plans.

---

## 12. Documentation and Maintenance

For every major imported component, document:
- Component name
- Source library
- Original source URL
- Installation method
- Dependencies
- Local file location
- Customizations
- Accessibility considerations
- Known limitations

Review imported components when their upstream dependencies or project framework versions change.

Avoid unnecessary re-copying of components and maintain local ownership of adapted source code where applicable.

---

## 13. Final Principle

The purpose of component libraries and MCP integrations is to improve development speed and quality.

They must not determine the website's visual identity.

**Talentwave Digital's design system, project architecture and approved creative direction always take priority over default component-library styling.**