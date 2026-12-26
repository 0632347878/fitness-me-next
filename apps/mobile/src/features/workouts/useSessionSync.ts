import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@fitness-me/shared/query-keys";
import { useCallback } from "react";

// Everything that shows a session's sets or state. Web misses the session detail
// and the plan, so a guided workout there keeps showing old progress.
export function useSessionSync() {
  const queryClient = useQueryClient();
  return useCallback(
    (sessionId: string) =>
      Promise.all(
        [
          queryKeys.workouts.all, // also covers `active`
          queryKeys.workouts.detail(sessionId),
          queryKeys.dashboardStats,
          queryKeys.plans.all,
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
    [queryClient],
  );
}
