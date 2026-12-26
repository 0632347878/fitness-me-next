import type { HttpClient } from "../http";
import { createAuthApi } from "./auth";
import { createDashboardApi } from "./dashboard";
import { createWorkoutsApi } from "./workouts";
import { createExercisesApi } from "./exercises";
import { createMetricsApi } from "./metrics";
import { createProgramsApi } from "./programs";
import { createPlansApi } from "./plans";
import { createUsersApi } from "./users";

export * from "./auth";
export * from "./dashboard";
export * from "./workouts";
export * from "./exercises";
export * from "./metrics";
export * from "./programs";
export * from "./plans";
export * from "./users";

export const createApi = (http: HttpClient) => ({
  auth: createAuthApi(http),
  dashboard: createDashboardApi(http),
  workouts: createWorkoutsApi(http),
  exercises: createExercisesApi(http),
  metrics: createMetricsApi(http),
  programs: createProgramsApi(http),
  plans: createPlansApi(http),
  users: createUsersApi(http),
});

export type Api = ReturnType<typeof createApi>;
