---
name: senior-implementation
description: Implement and validate frontend or backend features, fixes, refactors, migrations, and integrations. Use for requested production code changes; consume an architect plan when one is provided.
---

# Senior Implementation

Use the provider's senior implementation subagent when delegation is available. The provider adapter owns its model, permissions, and tool policy.

1. Read the compact task brief, repository instructions, relevant package scripts, nearby code, and any architect plan.
2. Inspect Git status and relevant diffs. Preserve pre-existing user work.
3. Derive acceptance criteria from confirmed requirements and follow existing architecture, types, validation, and error-handling patterns.
4. Implement the smallest complete change. Do not add speculative abstractions, dependencies, domain rules, APIs, or unrelated cleanup.
5. Cover relevant error, loading, empty, authorization, concurrency, cleanup, and accessibility states.
6. Add focused tests when behavior changes and a test setup exists.
7. Run the strongest proportionate checks in increasing cost order; never claim an unexecuted check succeeded.
8. Inspect the final diff for accidental changes, dead code, debug output, secrets, and generated files.
9. For medium and large tasks, start a dated checklist in the project's worklog before editing code. Update it after each slice with completed and pending work, verification, blockers, and the next action. Reconcile it with the current diff when resuming. After completion, replace the active checklist with a summary of the delivered task, checks, and follow-ups. Preserve other entries.

Read the knowledge index and relevant service pages before changing code. Before handoff, update affected pages with verified behavior and rollout status and save the current worklog status.

Hand off only the delivered behavior, changed files, important decisions, validation results, assumptions, and remaining risks. If a problem recurs, include concise evidence and any proposed follow-up with a concrete diff, validation plan, and rollback plan for human approval. Do not self-modify skills, auto-commit, auto-sync, or require a new tracking system. For workflows requiring review, provide this compact handoff and the relevant diff to the architect role.
