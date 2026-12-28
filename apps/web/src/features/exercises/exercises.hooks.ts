import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAllExercises,
  getExercises,
  getExercise,
  getEquipmentList,
  getExerciseFilterOptions,
  getAlternatives,
  createExercise,
  updateExercise,
  deleteExercise,
  setAlternatives,
  type ExercisesQuery,
  type CreateExercisePayload,
} from "./exercises.api";

// ─── Query keys ───────────────────────────────────────────────────────────────

const EX_LIST = (q: ExercisesQuery) => ["exercises", q] as const;
const EX_ONE  = (id: string)         => ["exercises", id] as const;
const EX_ALT  = (id: string, eq: string) => ["exercises", id, "alternatives", eq] as const;
const EQ_LIST = ["exercises", "equipment"] as const;
const FILTER_OPTIONS = ["exercises", "filter-options"] as const;

// ─── Public hooks ─────────────────────────────────────────────────────────────

export function useExercises(query: ExercisesQuery = {}) {
  return useQuery({
    queryKey: EX_LIST(query),
    queryFn: () => getExercises(query),
    placeholderData: (prev) => prev,
    staleTime: 5 * 60_000,
  });
}

/** The whole catalogue for the exercise pickers, named in `lang`. */
export function usePickerExercises(lang: "en" | "ru", enabled: boolean) {
  const query = useQuery({
    queryKey: ["exercises-all", lang],
    queryFn: () => getAllExercises(lang),
    staleTime: Infinity,
    enabled,
  });
  const exercises = useMemo(
    () => (query.data ?? []).map((ex) => ({
      ...ex,
      name: lang === "ru" ? (ex.nameRu ?? ex.name) : ex.name,
      altName: lang === "ru" ? ex.name : ex.nameRu,
    })),
    [query.data, lang],
  );
  return {
    exercises,
    // isFetching covers a retry, which would otherwise keep showing the error.
    loading: query.isFetching && !query.data,
    failed: query.isError && !query.data,
    retry: () => void query.refetch(),
  };
}

export function useExercise(id: string) {
  return useQuery({
    queryKey: EX_ONE(id),
    queryFn: () => getExercise(id),
    enabled: !!id,
    staleTime: 10 * 60_000,
  });
}

export function useEquipmentList() {
  return useQuery({
    queryKey: EQ_LIST,
    queryFn: getEquipmentList,
    staleTime: Infinity,
  });
}

export function useExerciseFilterOptions() {
  return useQuery({
    queryKey: FILTER_OPTIONS,
    queryFn: getExerciseFilterOptions,
    staleTime: 10 * 60_000,
  });
}

export function useAlternatives(exerciseId: string, equipment: string) {
  return useQuery({
    queryKey: EX_ALT(exerciseId, equipment),
    queryFn: () => getAlternatives(exerciseId, equipment),
    enabled: !!exerciseId && !!equipment,
    staleTime: 24 * 60 * 60_000,
  });
}

// ─── Admin mutations ──────────────────────────────────────────────────────────

export function useCreateExercise() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateExercisePayload) => createExercise(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["exercises"] }),
  });
}

export function useUpdateExercise(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<CreateExercisePayload>) => updateExercise(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exercises"] });
      qc.invalidateQueries({ queryKey: EX_ONE(id) });
    },
  });
}

export function useDeleteExercise() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteExercise(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["exercises"] }),
  });
}

export function useSetAlternatives(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (alternativeIds: string[]) => setAlternatives(id, alternativeIds),
    onSuccess: () => qc.invalidateQueries({ queryKey: EX_ONE(id) }),
  });
}

// ─── Sync hooks ───────────────────────────────────────────────────────────────
