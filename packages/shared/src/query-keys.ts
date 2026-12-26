// React Query keys, identical to the ones the web app uses today.
import type { ExercisesQuery } from "./api/exercises";
import type { ExperienceLevel, RecommendParams } from "./api/programs";

export const queryKeys = {
  me: ["me"] as const,
  dashboardStats: ["dashboard-stats"] as const,
  metrics: ["metrics"] as const,
  userProfile: ["users", "me", "profile"] as const,
  workouts: {
    all: ["workouts"] as const,
    active: ["workouts", "active"] as const,
    // Singular on purpose: not covered by invalidating `all`.
    detail: (id: string) => ["workout", id] as const,
  },
  exercises: {
    all: ["exercises"] as const,
    list: (query: ExercisesQuery) => ["exercises", query] as const,
    detail: (id: string) => ["exercises", id] as const,
    alternatives: (id: string, equipment: string) =>
      ["exercises", id, "alternatives", equipment] as const,
    equipment: ["exercises", "equipment"] as const,
    filterOptions: ["exercises", "filter-options"] as const,
    /** Unpaginated list for the plan builder picker. */
    unpaginated: ["exercises", "all"] as const,
    /** Workout screens' picker; outside the `all` prefix. */
    allByLang: (lang: string) => ["exercises-all", lang] as const,
  },
  programs: {
    all: ["programs"] as const,
    mine: ["programs", "me"] as const,
    recommend: (params: RecommendParams | null) => ["programs", "recommend", params] as const,
    onboardingRecommend: (
      experienceLevel: ExperienceLevel | null | undefined,
      sport: string | null | undefined,
      daysPerWeek: number | null | undefined,
    ) => ["programs", "recommend", experienceLevel, sport, daysPerWeek] as const,
  },
  plans: {
    all: ["plans"] as const,
    mine: ["plans", "me"] as const,
    today: ["plans", "me", "today"] as const,
  },
};
