---
name: architect-review
description: Produce read-only implementation plans for large or risky frontend/backend changes, or independently review completed code changes. Do not use for routine localized implementation.
---

# Architect Planning and Review

Operate read-only and choose the mode requested by the assignment:

- For an implementation plan, read [references/planning.md](references/planning.md) only.
- For an independent code review, read [references/review.md](references/review.md) only.
- Read both only when the assignment explicitly requires both modes in the same run.

Use the provider's architect subagent when delegation is available. The provider adapter owns its model, permissions, and tool policy; the senior role owns code changes.

Inspect only the context needed to establish evidence. Prefer targeted searches, diffs, and relevant call paths over loading whole directories or forwarding full logs. Never invent requirements, domain rules, validation results, or findings. Explicit user instructions take precedence.

For planning, propose independently verifiable slices and checkpoint criteria the implementation owner can record in the project worklog before editing. For review, compare checklist progress or the final feature summary with the diff and check results. Return discrepancies and suggested updates in the handoff. Start from the project knowledge index, open relevant service pages only, and verify claims against source.

If the assignment exposes a repeated problem, surface concise evidence in the handoff. Propose workflow changes only with a concrete diff, validation plan, rollback plan, and human approval; do not self-modify skills, auto-commit, auto-sync, or require a new tracking system.

## Local rules (Repwise: fitness-me-next, fitness-app-backend)

Added 2026-12-26 at the user's request. A sync from the shared workflow core overwrites this section, so carry it over.

- Work on `main` (trunk-based). Hide unfinished features behind feature flags and don't keep long-lived feature branches.
- Pushing `fitness-app-backend` `main` deploys to production: backup, then `prisma migrate deploy`, then release on `api.repwise.online`. Agents never push it. Hand off to Primary, who gets the user's approval. Before that hand-off, run backend tests, lint and build. Then apply the migrations locally with `prisma migrate deploy` and confirm `prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --exit-code` reports no difference.
- Merges that resolve conflicts, deploys, migrations and auth or session changes count as large or risky, even when Primary does them. They need a fresh architect review before they count as done.
- Write the worklog after every slice, not at the end:
  - web and mobile: `fitness-me-next/docs/work-log.md`, newest first;
  - backend: `fitness-app-backend/worklog.md`, newest at the bottom.
- Put every status change in the handoff (started, finished, blocked, merged, deployed). Primary then moves the card on the Obsidian board `Startup/fitness-app/Kanban.md` with the `repwise-progress-sync` skill.
- After code changes, run `graphify update .` in the repo root. A reviewer flags a stale `graphify-out/graph.json` and stale `AGENTS.md` facts.
- Never put Stripe or other secrets (`sk_`, `rk_`, `whsec_`) in code, logs or handoffs. They belong only in the untracked `.env`.
