import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLang } from "@/lib/lang-context";
import { refreshQuery } from "@/lib/refresh-query";
import {
  assignProgram,
  getMyProgram,
  getPrograms,
  getRecommendedPrograms,
  getUserProfile,
  updateUserProfile,
  type RecommendParams,
  type UpdateProfileInput,
} from "../programs.api";

export const PROGRAMS_KEY = ["programs"] as const;
export const MY_PROGRAM_KEY = ["programs", "me"] as const;
export const USER_PROFILE_KEY = ["users", "me", "profile"] as const;

// Queries with server texts carry `lang` last, so the prefixes above still match.
// keepPreviousData: the old language stays on screen until the new one arrives.

/** All available program templates */
export function usePrograms() {
  const { lang } = useLang();
  return useQuery({
    queryKey: [...PROGRAMS_KEY, lang],
    queryFn: () => getPrograms({ lang }),
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  });
}

/** Recommendations ranked by score */
export function useRecommendedPrograms(params: RecommendParams | null) {
  const { lang } = useLang();
  return useQuery({
    queryKey: ["programs", "recommend", params, lang],
    queryFn: () => getRecommendedPrograms(params!, { lang }),
    enabled: !!params,
    staleTime: 60_000,
    // Across languages only: new filters must not show the previous results.
    placeholderData: (previous, previousQuery) =>
      JSON.stringify(previousQuery?.queryKey[2]) === JSON.stringify(params) ? previous : undefined,
  });
}

/** Current user's assigned program */
export function useMyProgram() {
  const { lang } = useLang();
  return useQuery({
    queryKey: [...MY_PROGRAM_KEY, lang],
    queryFn: () => getMyProgram({ lang }),
    placeholderData: keepPreviousData,
  });
}

/**
 * Assign program mutation.
 * Switching the program invalidates the generated plan on the backend too
 * (see plans/generate), so /dashboard and /workouts/:id must drop their
 * cached plan — not just the program itself — or they keep rendering the
 * previous program's plan until an unrelated refetch happens to occur.
 */
export function useAssignProgram() {
  const qc = useQueryClient();
  const { lang } = useLang();
  return useMutation({
    mutationFn: (templateId: string) => assignProgram(templateId, { lang }),
    onSuccess: () => {
      refreshQuery(qc, MY_PROGRAM_KEY);
      refreshQuery(qc, USER_PROFILE_KEY);
      // Broad "plans" prefix covers both plans.me and plans.me.today.
      refreshQuery(qc, ["plans"]);
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}

/** User training profile (level, sport, equipment…) */
export function useUserProfile() {
  const { lang } = useLang();
  return useQuery({
    queryKey: [...USER_PROFILE_KEY, lang],
    queryFn: () => getUserProfile({ lang }),
    // The app shell gates on this query: without it a switch would remount the page.
    placeholderData: keepPreviousData,
  });
}

/** Update user training profile */
export function useUpdateUserProfile() {
  const qc = useQueryClient();
  const { lang } = useLang();
  return useMutation({
    mutationFn: (data: UpdateProfileInput) => updateUserProfile(data, { lang }),
    onSuccess: () => {
      refreshQuery(qc, USER_PROFILE_KEY);
      refreshQuery(qc, MY_PROGRAM_KEY);
    },
  });
}
