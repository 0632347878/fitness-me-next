# Local rules (Repwise: fitness-me-next, fitness-app-backend)

Added 2026-12-26 at the user's request. These rules apply to Primary, architect and senior. This file belongs to the project: `sync.sh` from the shared workflow does not touch it.

- Work on `main` (trunk-based). Hide unfinished features behind feature flags and don't keep long-lived feature branches.
- Pushing `fitness-app-backend` `main` deploys to production: backup, then `prisma migrate deploy`, then release on `api.repwise.online`. Agents never push it. Hand off to Primary, who gets the user's approval. Before that hand-off, run backend tests, lint and build. Then apply the migrations locally with `prisma migrate deploy` and confirm `prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --exit-code` reports no difference.
- Merges that resolve conflicts, deploys, migrations and auth or session changes count as large or risky, even when Primary does them. They need a fresh architect review before they count as done.
- Write the worklog after every slice, not at the end:
  - web and mobile: `fitness-me-next/docs/work-log.md`, newest first;
  - backend: `fitness-app-backend/worklog.md`, newest at the bottom.
- After code changes, run `graphify update .` in the repo root. A reviewer flags a stale `graphify-out/graph.json` and stale `AGENTS.md` facts.
- Never put Stripe or other secrets (`sk_`, `rk_`, `whsec_`) in code, logs or handoffs. They belong only in the untracked `.env`.

## Kanban sync (Obsidian `Startup/fitness-app/Kanban.md`)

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
