---
name: ai-efficiency-optimisator
description: Keeps agent sessions cheap without lowering quality by navigating code through Graphify, reading only the needed lines, batching calls and splitting unrelated work. Use at the start of every session, before exploring a codebase, and when the user asks about tokens, cost, cache, context size, Graphify or efficiency.
---

# AI Efficiency Optimisator

A session-start hook prints the rules below into every new session. They stay in force until it ends.

## Session rules

1. **Graph first.** For any "where is", "how does" or "what depends on" question about code, run `graphify query "<question>"` (or `explain`, `path`, `affected`) before `grep`, `find` or reading files. Then verify in the source.
2. **Skip the graph only when** the exact file is already known, the target is not code (logs, copy, config values), or the graph is missing or gave no useful answer. Name the reason in one short line.
3. **Read ranges, not files.** Open the lines the graph or search points to. Read a whole file only if it is short or will be rewritten.
4. **Keep output small.** Filter logs and command output before they reach the context. Never print a file, schema or stylesheet "just in case".
5. **Do not pay twice.** Do not re-read unchanged files or re-check facts already established. Send independent calls together.
6. **One task per session.** When the user moves to unrelated work, finish or record the current state, then suggest a new session in one line.
7. **Refresh the graph after code changes** with the project's documented command, by default `graphify update .`.
8. **Never save on quality.** Tests, reviews, live checks, security and reading the user's words are not optional.

## Self-check

Before the final answer on a code task, check rules 1 to 4 against the calls actually made. If one was broken, say so plainly in the report and correct course. Do not wait for the user to notice.

## Explaining usage numbers

- A high cache-read share shows that prompt caching works. It does not show that Graphify or these rules work.
- Cache read grows with context size multiplied by the number of steps. Cache write is new content entering the context, so unneeded file dumps show up there first.
- `graphify benchmark` compares against loading the whole codebase, which nobody does. Do not present its result as real savings.
- To measure real savings, run the same task from the same commit in two clean sessions, with and without the graph. Compare cache write, cache read, steps and whether the result passed the same checks. Repeat before drawing a conclusion.
- Never claim a saving that was not measured.
