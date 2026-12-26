# Engineering workflow

Use the smallest sufficient workflow:

- **Small:** localized, reversible change with no contract, data, security, deployment, or cross-repository impact. The primary agent implements it, performs focused validation, and delegates final review to a fresh architect.
- **Medium:** meaningful behavior change contained to one repository. Delegate implementation to the senior role, then independent review to a fresh architect role. Return confirmed findings for fixes and verification.
- **Large or risky:** API/schema changes, authentication or authorization, migrations, deployment, cross-repository work, critical-path performance, or broad refactoring. Delegate a read-only plan to the architect role, implementation to the senior role, and final review to a fresh architect role; verify fixes.

For all implementation tasks, validate the implementation against acceptance criteria and run the relevant checks before final independent architect review. After confirmed findings, implement fixes and repeat validation before the architect verifies them. The architect review is the final gate on the code.

Before reporting any code, deployment, infrastructure, access, or configuration work as done, the primary agent runs the `critic` skill on the delivered result and its live state. The critic does not replace the architect review: the architect looks for defects in the diff, while the critic checks that the user's request was met, claims are proven, and the report is honest. On a rejection, fix the findings that are in scope and run the critic again. If a blocker needs the user or an outside party, report the work as not done and name the blocker.

Pass compact briefs containing the goal, confirmed requirements, acceptance criteria, affected areas, and relevant diff or validation results. Do not forward the full conversation or unrelated repository content when a summary is sufficient.

Share source excerpts with their original names and comments. Select the fields needed for the current decision before passing structured tool output to an agent, including any relevant errors.

The primary agent owns scope selection, user communication, and final accountability; it uses the active session and provider. Delegated `architect_review`/`architect-review` performs read-only planning or independent review, while delegated `senior_implementation`/`senior-implementation` changes code and validates it. Role instructions live in the installed skills; model, permissions, and tool settings live in the provider adapter. In Codex, the architect is `gpt-6-astra` at ultra effort with read-only access and the senior is `gpt-5.6-terra` at medium effort with workspace-write access. Claude adapter values remain provider-specific and are preserved as configured.

For a repeated problem, include the evidence in the handoff. Improvement proposals must show a concrete diff, validation plan, and rollback plan, then obtain human approval before implementation and review. Sync to connected projects is an explicit human-directed step after that review. Do not let skills self-modify, auto-commit, or auto-sync. Do not create a mandatory storage system for repeated problems.

## Graphify

Follow the `ai-efficiency-optimisator` skill for the whole session.

Graphify is the default for codebase navigation in every repository connected to this workflow. When the CLI and a usable graph are available, start codebase exploration with a focused Graphify query and pass this rule to delegated explorers. Verify relevant findings against source files.

Use the repository's graph location and refresh command when defined, with `graphify-out/graph.json` as the default index location. After code changes, run the documented refresh command when available. If Graphify or the index is unavailable or unsuitable, report the limitation and continue with targeted source inspection.

## Scope and checkpoints

Give each delegated task one outcome, acceptance criteria, bounded files or services, and a stopping condition. Split long work into independently verifiable slices. At each checkpoint report completed work, checks, and blockers. If investigation stops producing new evidence, a check repeatedly fails, or the task crosses an unplanned boundary, return a concise handoff to the primary agent for a decision. Resume authorized work from the checkpoint.

## Worklog and project knowledge

Use `worklog.md` or the project-defined equivalent. For small changes, Primary records the delivered outcome, check results, and remaining work.

For medium and large tasks, the implementation owner creates a dated task entry with a checklist of independently verifiable slices before editing code. Update the entry after each slice and before handoff or a planned stop. Record completed and pending items, check results, blockers, and the next concrete action. On resume, read the entry and reconcile it with the current diff and checks before continuing.

When the task is complete, replace its active checklist with a dated summary titled for the feature or task delivered. Include the delivered behavior, verification and results, and any remaining limitations or follow-ups. Preserve other worklog entries. Primary checks that the entry is current. Read-only agents propose checkpoints and return findings for the implementation owner to record.

Use the project's existing knowledge base or default to `docs/knowledge/INDEX.md` with short pages grouped by service or domain. Start from the index and open only the pages relevant to the task. Record each service's responsibility, verified implementation or rollout status, interfaces and dependencies, important constraints and failure modes, and links to source or decisions. Update affected pages whenever implementation changes those facts. Create the index and first relevant page when needed for durable context. Preserve existing project conventions and entries.

Keep current facts in topic pages linked from the knowledge index. Use the worklog for delivery history. Link to evidence from topic pages and avoid duplicating whole log entries.

Explicit user instructions take precedence.
