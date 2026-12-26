#!/usr/bin/env bash
# Session-start hook: prints the "Session rules" from SKILL.md plus the state of this
# repository's graph. Read-only, and never blocks a session from starting.
skill="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/SKILL.md"
[[ -r "$skill" ]] || exit 0

echo "ai-efficiency-optimisator is active. Follow these rules for the whole session:"
awk '/^## /{on=($0=="## Session rules"); next} on && NF' "$skill"

root="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
graph="$root/graphify-out/graph.json"
if ! command -v graphify >/dev/null 2>&1; then
  echo "Graph: the graphify CLI is not installed. Use targeted search."
elif [[ ! -f "$graph" ]]; then
  echo "Graph: none in $root. If the project instructions name a shared graph, query that one. Otherwise use targeted search."
else
  # A commit or an uncommitted edit newer than the graph means it may be out of date.
  # Docs, agent files and the graph itself are not code, so they do not count.
  code=(. ':!*.md' ':!.claude' ':!.codex' ':!.agents' ':!graphify-out')
  stale=false
  last_commit="$(git -C "$root" log -1 --format=%ct -- "${code[@]}" 2>/dev/null || echo 0)"
  built="$(stat -f %m "$graph" 2>/dev/null || stat -c %Y "$graph" 2>/dev/null || echo 0)"
  (( last_commit > built )) && stale=true
  while IFS= read -r -d '' file; do
    [[ "$root/$file" -nt "$graph" ]] && stale=true && break
  done < <(git -C "$root" ls-files -z --modified --others --exclude-standard -- "${code[@]}" 2>/dev/null)
  if [[ "$stale" == true ]]; then
    echo "Graph: $graph may be out of date. Refresh it before relying on it."
  else
    echo "Graph: $graph is ready."
  fi
fi
exit 0
