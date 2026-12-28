import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLang } from "@/lib/lang-context";
import { refreshQuery } from "@/lib/refresh-query";
import {
  generatePlan,
  getMyPlan,
  getTodayWorkout,
  startTodayWorkout,
} from "../plans.api";

export const MY_PLAN_KEY = ["plans", "me"] as const;
export const TODAY_KEY = ["plans", "me", "today"] as const;

export function useMyPlan() {
  const { lang } = useLang();
  return useQuery({
    queryKey: [...MY_PLAN_KEY, lang],
    queryFn: () => getMyPlan({ lang }),
  });
}

export function useTodayWorkout() {
  const { lang } = useLang();
  return useQuery({
    queryKey: [...TODAY_KEY, lang],
    queryFn: () => getTodayWorkout({ lang }),
    // Keeps the page, and any swapped exercise, on screen during a language switch.
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
}

export function useGeneratePlan() {
  const qc = useQueryClient();
  const { lang } = useLang();
  return useMutation({
    mutationFn: () => generatePlan({ lang }),
    onSuccess: () => {
      refreshQuery(qc, MY_PLAN_KEY);
      refreshQuery(qc, TODAY_KEY);
    },
  });
}

export function useStartTodayWorkout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: startTodayWorkout,
    onSuccess: () => {
      refreshQuery(qc, TODAY_KEY);
      qc.invalidateQueries({ queryKey: ["workouts", "active"] });
    },
  });
}
