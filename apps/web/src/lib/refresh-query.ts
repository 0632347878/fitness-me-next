import type { QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Invalidate after a mutation a key that is cached once per language. The copies
 * no screen is using are dropped: invalidated, they would still be shown on the
 * next language switch, and an outdated profile redirects to onboarding.
 */
export function refreshQuery(qc: QueryClient, queryKey: QueryKey) {
  qc.removeQueries({ queryKey, type: "inactive" });
  qc.invalidateQueries({ queryKey });
}
