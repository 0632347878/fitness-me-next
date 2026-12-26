# Project instructions

Before planning, implementation, or review, read and follow `.claude/AGENT_WORKFLOW.md`.

Map the architect role to `architect-review` and the senior implementation role to `senior-implementation`.

The primary agent uses the active Claude session and owns scope and user communication. Delegated role model and permission values remain exactly as configured in this adapter; shared core must not normalize them.

Follow the shared Graphify workflow. Document custom index locations and refresh commands in this project's instructions.

Add project-specific instructions below this line. Keep confirmed requirements separate from assumptions, and do not place reusable workflow rules here.

## Project rules

- Every role (Primary, architect, senior) reads and follows `.claude/LOCAL_RULES.md`: deploys, reviews, worklogs, secrets and board moves. Primary names this file in every brief to a delegated role.
- Project-specific rules, commands, architecture and Graphify paths live in `AGENTS.md` (and nested `apps/*/AGENTS.md`). Read them before any task; ignore its `.codex/` workflow paths and use `.claude/AGENT_WORKFLOW.md` instead.
- Mobile app work follows `docs/plan/mobile-rn-plan.md`.

## Kanban sync (Repwise)

- Every task lives as a card on the Obsidian board `/Users/mac/Documents/Obsidian Vault/Startup/fitness-app/Kanban.md`. Columns: Backlog, This quarter, This week, In progress, Review, Blocked, Done.
- Move the card at each workflow step, together with the worklog line, not at the end:
  - task chosen → In progress;
  - handed to architect review → Review;
  - confirmed findings → back to In progress, plus one `Fix: …` card per finding;
  - approved, or pushed/deployed with the user's OK → Done `@{date}` with the commit or deploy id;
  - waiting on the user or outside → Blocked `← reason`.
- Use the `repwise-progress-sync` skill for the full mapping, DevLog/Overview and `events.md`. `.claude/LOCAL_RULES.md` says which role moves which cards.
