import type { HttpClient } from "../http";

export type DashboardStats = {
  workoutsThisWeek: number;
  totalWorkouts: number;
  totalSets: number;
  currentWeight: number | null;
  streak: number;
  recentWorkouts: RecentWorkout[];
};

export type RecentWorkout = {
  id: string;
  startedAt: string;
  finishedAt: string | null;
  notes: string | null;
  sets: {
    id: string;
    setNumber: number;
    reps: number | null;
    weight: number | null;
    duration: number | null;
    exercise: { id: string; name: string; category: string };
  }[];
};

export const createDashboardApi = (http: HttpClient) => ({
  getDashboardStats: () =>
    http.request<DashboardStats>({ method: "GET", path: "/dashboard/stats" }),
});
