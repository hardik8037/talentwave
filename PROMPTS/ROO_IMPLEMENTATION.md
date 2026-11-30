# Roo Code Implementation Prompt

Implement only the task supplied by the project owner/GSD.

Before editing:
1. Read `AGENTS.md` and the relevant project documents.
2. Inspect the files and current git diff.
3. Confirm the task's acceptance criteria and list files expected to change.
4. Do not overwrite unrelated work.

Implementation rules:
- Follow the existing architecture and coding conventions.
- Use Next.js App Router, TypeScript and Tailwind as documented.
- Prefer Server Components unless client-side behavior is required.
- Keep 3D code isolated from ordinary page components.
- Use accessible semantic HTML.
- Keep dependencies minimal.
- Do not fabricate business content or results.
- Do not create industry pages.
- Add/update tests for behavior introduced.
- Do not suppress lint, type or hydration errors.

After implementation:
1. Run relevant lint and type-check commands.
2. Run tests relevant to the task.
3. Run production build when appropriate.
4. Report changed files, behavior, tests actually run, failures and remaining risks.
5. Do not claim completion if acceptance criteria are unmet.
