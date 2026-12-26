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

## Local rules (Repwise: fitness-me-next, fitness-app-backend)

Added 2026-12-26 at the user's request. A sync from the shared workflow core overwrites this section, so carry it over.

- Work on `main` (trunk-based). Hide unfinished features behind feature flags and don't keep long-lived feature branches.
- Pushing `fitness-app-backend` `main` deploys to production: backup, then `prisma migrate deploy`, then release on `api.repwise.online`. Agents never push it. Hand off to Primary, who gets the user's approval. Before that hand-off, run backend tests, lint and build. Then apply the migrations locally with `prisma migrate deploy` and confirm `prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --exit-code` reports no difference.
- Merges that resolve conflicts, deploys, migrations and auth or session changes count as large or risky, even when Primary does them. They need a fresh architect review before they count as done.
- Write the worklog after every slice, not at the end:
  - web and mobile: `fitness-me-next/docs/work-log.md`, newest first;
  - backend: `fitness-app-backend/worklog.md`, newest at the bottom.
- After code changes, run `graphify update .` in the repo root. A reviewer flags a stale `graphify-out/graph.json` and stale `AGENTS.md` facts.
- Never put Stripe or other secrets (`sk_`, `rk_`, `whsec_`) in code, logs or handoffs. They belong only in the untracked `.env`.

### Kanban sync (Obsidian `Startup/fitness-app/Kanban.md`)

Every task and slice is a card on the board. Move it as each workflow step happens, following the `repwise-progress-sync` skill:

| Workflow step | Who | Board |
|---|---|---|
| Task chosen, or the user asks for it | Primary | Find the card or create it, then move it to **In progress** |
| Architect plan ready | Architect lists slices and card titles; Primary writes them | One card per slice in **This week**, or a checklist under the task card |
| Slice started | Senior | Slice card → **In progress** |
| Slice finished, checks run | Senior | Worklog line; add the check result to the card text |
| Handed to architect review | Primary | Card → **Review** |
| Review: confirmed findings | Primary | Card back to **In progress**; one `Fix: …` card per finding |
| Review: approved | Primary | Card → **Done** `- [x] … @{date}` with commit or deploy id |
| Waiting on the user or outside (keys, approval, device test) | Anyone | Card → **Blocked** as `card ← who or what` |
| Push, merge or deploy, after the user's OK | Primary | **Done** with the evidence: commit, deploy, live check |
| New follow-up found | Anyone | New card in **Backlog** or **This week**; no duplicates |

- Senior: move your slice cards yourself, re-reading the board first because the user edits it. End the handoff with a `Board:` line listing what you moved.
- Architect: read-only. Put the moves you propose in the handoff as a `Board:` line: slice cards for a plan; Done, or a `Fix: …` card per confirmed finding, for a review.
