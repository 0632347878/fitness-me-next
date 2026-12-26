// Ported from apps/web/src/features/exercises/exercises.hooks.ts (reading only).
import { useQuery } from "@tanstack/react-query";

import { getAlternatives, getExercise, getExerciseFilterOptions } from "./exercises.api";

export function useExercise(id: string) {
  return useQuery({
    queryKey: ["exercises", id],
    queryFn: () => getExercise(id),
    enabled: !!id,
    staleTime: 10 * 60_000,
  });
}

export function useExerciseFilterOptions() {
  return useQuery({
    queryKey: ["exercises", "filter-options"],
    queryFn: getExerciseFilterOptions,
    staleTime: 10 * 60_000,
  });
}

export function useAlternatives(exerciseId: string, equipment: string) {
  return useQuery({
    queryKey: ["exercises", exerciseId, "alternatives", equipment],
    queryFn: () => getAlternatives(exerciseId, equipment),
    enabled: !!exerciseId && !!equipment,
    staleTime: 24 * 60 * 60_000,
  });
}
