# Antigravity Agent Workflow

## Roles

### GSD — planning and orchestration
Use for:
- Repository analysis
- Requirements clarification
- Architecture and milestone planning
- Breaking work into small tasks
- Tracking acceptance criteria

GSD should plan before implementation. It should not trigger a giant one-shot build.

### Roo Code — implementation
Use for:
- Implementing approved tasks
- Building components and routes
- Writing tests
- Fixing specific defects
- Updating documentation

Roo Code should inspect existing code and make focused changes.

### Ralph Loop — bounded iteration
Use only for a specific task with:
- A clear objective
- Explicit acceptance criteria
- A maximum iteration count
- A stop condition
- A test command or observable verification

Do not run an unbounded loop or allow it to expand scope.

### CodeRabbit — independent review
Use after meaningful code changes:
- Review diffs
- Identify bugs, security issues and maintainability concerns
- Prioritize findings by severity
- Ask the implementation agent to fix valid findings
- Re-run tests after fixes

A review is not a substitute for tests or human acceptance.

## Recommended sequence
1. GSD inspects and plans.
2. Owner approves milestone and task.
3. Roo Code implements one task.
4. Run lint, type-check and relevant tests.
5. CodeRabbit reviews the diff.
6. Roo Code fixes confirmed issues.
7. Re-run checks.
8. GSD updates progress and next tasks.
9. Commit the completed milestone.

## Parallel work
Only parallelize independent tasks with clear file ownership. Avoid multiple agents editing the same shared components, design tokens or route files simultaneously. Use separate branches/worktrees when supported.

## Context discipline
- Keep `AGENTS.md` as the persistent project rule file.
- Keep detailed plans in `ROADMAP.md` or GSD's own project state.
- Do not paste the entire project specification into every small task.
- Reference the relevant docs and exact acceptance criteria.
