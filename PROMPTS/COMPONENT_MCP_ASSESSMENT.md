# ROO CODE — MCP & COMPONENT ECOSYSTEM ASSESSMENT

## Task Type
Discovery, research, compatibility assessment and proposed configuration.

## Project
Talentwave Digital

## Primary Objective

Investigate and prepare a reliable MCP-powered component discovery workflow for the Talentwave Digital website.

The objective is to allow Roo Code and other approved AI agents to discover, inspect and integrate pre-built UI components from verified component libraries.

This task is strictly an assessment task.

Do not modify production pages, install UI packages or apply MCP configuration without explicit project-owner approval.

---

## 1. Mandatory Project Context

Before starting, read:

- `AGENTS.md`
- `PROJECT_BRIEF.md`
- `DESIGN_SYSTEM.md`
- `TECHNICAL_ARCHITECTURE.md`
- `THREE_D_HERO.md`
- `ANTIGRAVITY_WORKFLOW.md`
- `MCP_COMPONENT_WORKFLOW.md`

Also inspect the existing repository structure and current Git changes.

Follow the documented project architecture.

### Existing technology direction

- Next.js App Router
- React
- TypeScript
- Tailwind CSS v4
- Three.js
- React Three Fiber
- GSAP

Verify actual installed versions rather than assuming them.

### Design system

- Background: #08090B
- Cyan: #0CC0FD
- Deep purple: #3B0A6B
- Headings: Space Grotesk
- Body: Inter

---

## 2. Repository Inspection

Before researching integrations:

1. Inspect the complete repository structure.
2. Read AGENTS.md.
3. Read existing package.json and lockfile.
4. Identify actual framework versions.
5. Identify current component libraries.
6. Identify existing reusable components.
7. Inspect Tailwind configuration.
8. Inspect existing design tokens.
9. Inspect existing MCP configuration.
10. Inspect current Git status and diff.

Report existing work and any potential conflicts.

Do not overwrite existing files or configuration.

---

## 3. Component Ecosystem Research

Evaluate the following sources.

### 3.1 21st.dev

Official website:
https://21st.dev/

Investigate:
- Component discovery capabilities.
- Official MCP availability.
- Installation methods.
- Component retrieval workflow.
- Antigravity compatibility.
- Roo Code compatibility.
- React compatibility.
- Next.js compatibility.
- Tailwind CSS v4 compatibility.
- Dependencies and licensing.

### 3.2 shadcn/ui

Official website:
https://ui.shadcn.com/

Investigate:
- Official shadcn MCP server.
- Registry support.
- Antigravity compatibility.
- Roo Code compatibility.
- Configuration format.
- Transport requirements.
- Authentication.
- CLI workflow.
- Tailwind CSS v4 compatibility.
- Component customization.

Official MCP documentation:
https://ui.shadcn.com/docs/mcp

Verify that the documentation and setup instructions are current before recommending a configuration.

### 3.3 Magic UI

Official website:
https://magicui.design/

Investigate:
- Available components.
- Official MCP availability, if any.
- Registry and CLI workflows.
- Animation dependencies.
- React and Next.js compatibility.
- Tailwind CSS v4 compatibility.
- Accessibility.
- Performance.

### 3.4 Aceternity UI

Official website:
https://ui.aceternity.com/

Investigate:
- Available components.
- Official MCP availability, if any.
- Installation methods.
- Registry and CLI workflows.
- React compatibility.
- Tailwind CSS v4 compatibility.
- Animation dependencies.
- Accessibility.
- Performance.

### Research rules

- Use official documentation first.
- Do not invent package names or MCP endpoints.
- Clearly distinguish verified capabilities from assumptions.
- Do not claim MCP support merely because a CLI or registry exists.
- Provide official source links.
- Identify limitations and setup requirements.

---

## 4. Antigravity MCP Investigation

Determine the exact MCP integration requirements for the current Antigravity environment.

Investigate:

1. Supported MCP transports.
2. Configuration file format.
3. Local MCP server support.
4. Remote MCP server support.
5. Authentication requirements.
6. OAuth or API-key requirements.
7. Required Node.js or npm runtime.
8. User-level versus project-level configuration.
9. How Roo Code receives MCP tools.
10. How to verify a working MCP connection.
11. How to diagnose failed connections.
12. Security and credential handling.

Do not assume that configurations written for Cursor, Claude Code or VS Code are compatible.

Use current official Antigravity documentation wherever available.

If a capability cannot be verified, explicitly label it as unverified.

---

## 5. Official shadcn MCP Assessment

Investigate the official shadcn MCP server in detail.

Report:

- Official documentation.
- Package or server identifier.
- Supported transport.
- Configuration structure.
- Required commands.
- Authentication.
- Permissions.
- Registry capabilities.
- Roo Code compatibility.
- Antigravity compatibility.
- Verification procedure.
- Known limitations.

Provide a proposed configuration example only when it is supported by verified documentation.

Do not apply the configuration.

---

## 6. Component Discovery Test Plan

Identify suitable components for the following website sections:

1. Homepage hero.
2. Navbar and mega menu.
3. Services overview.
4. Service cards.
5. Agency introduction.
6. Portfolio showcase.
7. Case study layouts.
8. Process timeline.
9. Testimonials.
10. Blog cards.
11. CTA sections.
12. Contact forms.
13. Footer.
14. Interactive buttons and UI elements.

For major sections, identify at least three suitable alternatives wherever enough candidates are available.

For every candidate, provide:

- Component name.
- Component library.
- Official URL.
- Preview URL or screenshot, when available.
- Main functionality.
- Dependencies.
- Installation method.
- React compatibility.
- Tailwind compatibility.
- Accessibility considerations.
- Responsive behavior.
- Customization effort.
- Suitability for Talentwave Digital.

Do not claim to have visually inspected a preview if only documentation or source code was examined.

### Hero-specific requirements

The hero is a high-priority visual area.

Search for distinctive art direction rather than generic marketing templates.

Reject:
- Liquid waves.
- Floating spheres.
- Generic particle globes.
- Rotating logos.
- Generic marketing icons.

Refer to THREE_D_HERO.md for creative direction.

Do not select or implement the final hero concept during this assessment.

---

## 7. Dependency Compatibility Assessment

For every recommended library or component:

1. Check React peer dependencies.
2. Check Next.js compatibility.
3. Check Tailwind CSS v4 compatibility.
4. Identify animation dependencies.
5. Identify icon dependencies.
6. Identify styling dependencies.
7. Check package maintenance.
8. Identify possible version conflicts.
9. Identify overlapping functionality.
10. Recommend the smallest practical dependency set.

Do not upgrade or change core dependencies.

Do not install any packages.

---

## 8. Recommended MCP and Component Architecture

Propose a practical integration strategy for the project.

Separate:

### MCP-based discovery
What agents can search, inspect or retrieve through MCP.

### Registry-based installation
What can be installed through component registries.

### CLI-based installation
What requires a terminal command or package manager.

### Manual integration
What requires reviewing and copying source code manually.

For each method, explain its advantages, limitations and compatibility requirements.

Recommend which tools should be used by Roo Code and which should be used by the project owner.

---

## 9. Proposed Antigravity Configuration

Prepare the recommended MCP configuration for the verified integrations.

For each integration, include:

- Server name.
- Official source.
- Required configuration.
- Transport.
- Authentication.
- Required environment variables, if any.
- Setup instructions.
- Verification instructions.
- Removal or rollback instructions.

Important:

This is a proposal only.

Do not:
- Create or overwrite MCP configuration files.
- Add credentials.
- Modify user-level settings.
- Install MCP servers.
- Change existing MCP connections.

Wait for owner approval.

---

## 10. Component Installation Workflow

Design a repeatable workflow for future implementation.

The proposed workflow should be:

1. Identify the required component.
2. Search the existing project.
3. Search approved component sources.
4. Compare suitable alternatives.
5. Inspect source and dependencies.
6. Verify compatibility.
7. Present candidates to the owner when approval is required.
8. Install the approved component.
9. Adapt its appearance to the design system.
10. Integrate it into the existing architecture.
11. Validate responsiveness.
12. Validate accessibility.
13. Run lint and type checks.
14. Review performance.
15. Report completion.

Clearly explain which steps can be automated through MCP and which require human review.

---

## 11. Security and Quality Requirements

- Use official MCP servers and trusted sources.
- Do not expose API keys or tokens.
- Do not execute unverified installation commands.
- Review component source before integration.
- Check package permissions and dependencies.
- Avoid unnecessary dependencies.
- Preserve existing project configuration.
- Keep imported components maintainable.
- Follow the project's accessibility and performance standards.

---

## 12. Strict No-Modification Rules

This task is research and assessment only.

You MUST NOT:

- Install UI component packages.
- Install MCP servers.
- Modify package.json.
- Modify the lockfile.
- Modify existing MCP configuration.
- Add API keys or credentials.
- Copy component source code.
- Create production components.
- Modify website pages.
- Change design tokens.
- Change the project's architecture.
- Delete or overwrite existing files.
- Modify unrelated documentation.

Read-only inspection and research are allowed.

Do not perform any configuration change without explicit project-owner approval.

---

## 13. Required Final Report

Submit the report using this structure.

### A. Repository Assessment
- Existing architecture.
- Installed framework versions.
- Existing component libraries.
- Existing reusable components.
- Current MCP configuration.
- Compatibility risks.

### B. Component Library Comparison

Compare:

- 21st.dev
- shadcn/ui
- Magic UI
- Aceternity UI

Include MCP availability, registry/CLI support, Antigravity compatibility, dependencies and limitations.

### C. Antigravity MCP Compatibility
- Supported transport.
- Configuration format.
- Authentication.
- Local/remote support.
- Roo Code integration.
- Verification process.
- Unverified capabilities.

### D. Recommended MCP Integrations
Rank the recommended integrations and explain why.

### E. Component Shortlist
Provide component candidates for the required website sections with source links and compatibility details.

### F. Dependency Assessment
List existing, required, optional and potentially conflicting dependencies.

### G. Proposed Configuration
Provide exact configuration examples only when verified.

### H. Component Architecture
Recommend a reusable component structure that follows the existing architecture.

### I. Implementation Workflow
Explain how future component discovery and integration should work.

### J. Risks and Limitations
Identify technical, security, licensing, accessibility and performance risks.

### K. Approval Checklist
List every action requiring project-owner approval.

### L. Final Status
Report:

- Files inspected.
- Files changed.
- Configuration changed.
- Packages installed.
- MCP integrations verified.
- Research completed.
- Tests actually run.
- Unverified items.
- Pending owner decisions.

---

## 14. Acceptance Criteria

The task is complete only when:

- [ ] All relevant project documentation has been reviewed.
- [ ] Repository structure and Git changes have been inspected.
- [ ] All four component ecosystems have been evaluated.
- [ ] Antigravity MCP compatibility has been investigated.
- [ ] Official shadcn MCP setup has been assessed.
- [ ] Verified capabilities are separated from assumptions.
- [ ] Component candidates have been documented.
- [ ] Major sections have multiple alternatives wherever available.
- [ ] Dependency compatibility has been assessed.
- [ ] A reusable discovery workflow has been proposed.
- [ ] Proposed MCP configurations are documented.
- [ ] Risks and limitations are identified.
- [ ] No packages have been installed.
- [ ] No MCP configuration has been changed.
- [ ] No production files have been modified.
- [ ] A complete report has been submitted.

## 15. Final Instruction

Complete the assessment and submit your report.

**STOP after the report.**

Do not install, configure or modify anything until the project owner reviews the findings and explicitly approves the next task.

The goal is to establish a reliable MCP-powered component workflow, not to start building website sections.