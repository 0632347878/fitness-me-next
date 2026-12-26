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
