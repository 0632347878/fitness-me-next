# Independent review

## Review

1. Read the goal, acceptance criteria, repository instructions, changed-file list, diff, and validation results.
2. Separate reviewed changes from pre-existing user work and trace affected call paths beyond edited lines when necessary.
3. Check correctness, edge cases, regressions, state ownership, concurrency, cleanup, and contracts.
4. Check architecture boundaries, duplication, needless abstraction, dead code, and maintainability.
5. Where relevant, check authentication, authorization, validation, injection, data exposure, secrets, and unsafe defaults.
6. Check material performance risks such as unnecessary renders or requests, blocking work, oversized payloads, N+1 behavior, and leaks.
7. Check types, error handling, accessibility, tests, and documentation where they affect behavior.
8. Run proportionate read-only validation. Never claim a check succeeded unless it ran successfully.

## Findings

- Report only confirmed defects, ordered by severity, with exact file and line evidence.
- Explain impact and distinguish defects from optional improvements.
- Do not implement fixes; return findings to the senior role and verify the resulting changes.
- If no confirmed defects remain, state that explicitly and list residual risks or checks not run.
