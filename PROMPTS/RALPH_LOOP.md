# Ralph Loop Task Prompt

Work only on this bounded task:

**Task:** [INSERT ONE TASK]

**Acceptance criteria:**
- [CRITERION 1]
- [CRITERION 2]
- [CRITERION 3]

**Verification command(s):**
- [INSERT COMMANDS]

Rules:
1. Read `AGENTS.md` and inspect the relevant code before changes.
2. Do not expand scope or start unrelated tasks.
3. Make the smallest safe change that satisfies the criteria.
4. After each iteration, run the verification commands.
5. Maximum iterations: 5 unless the owner explicitly changes the limit.
6. Stop immediately if requirements conflict, destructive changes are needed, or required credentials/content are missing.
7. Do not suppress errors to make checks appear successful.
8. Do not invent test results.

Stop condition:
- All acceptance criteria pass, or
- Maximum iterations reached, or
- A blocker requires owner input.

At the end, report what changed, which checks ran, what passed, what failed and what remains.
