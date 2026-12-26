import type { HttpClient } from "../http";
import type { Exercise } from "./exercises";

export type WorkoutSet = {
  id: string;
  setNumber: number;
  reps: number | null;
  weight: number | null;
  duration: number | null;
  rpe: number | null;
  exercise: Pick<Exercise, "id" | "name" | "category">;
};

export type WorkoutKind = "guided" | "freestyle";

export type WorkoutSession = {
  id: string;
  startedAt: string;
  finishedAt: string | null;
  notes: string | null;
  kind: WorkoutKind;
  planDayId: string | null;
  sets: WorkoutSet[];
};

/** A finished (historical) workout session. finishedAt is guaranteed non-null. */
export type WorkoutHistory = WorkoutSession & { finishedAt: string };

/** One prescribed slot from the plan day (guided sessions only). */
export type PrescribedSlot = {
  exerciseId: string;
  name: string;
  nameRu: string | null;
  category: string;
  muscleGroups: string[];
  order: number;
  sets: number;
  repsMin: number;
  repsMax: number;
  rpe: number | null;
  restSec: number;
  targetWeight: number | null;
  notes: string | null;
};

/** Single-session fetch: carries the guided extras the list endpoint omits. */
export type WorkoutSessionDetail = WorkoutSession & {
  planLabel: string | null;
  prescribed: PrescribedSlot[];
};

export type CreateSetInput = {
  exerciseId: string;
  setNumber: number;
  reps?: number;
  weight?: number;
  duration?: number;
  rpe?: number;
  isAlternative?: boolean;
  substituteFor?: string;
};

export type ActiveWorkout = {
  id: string;
  startedAt: string;
  kind: WorkoutKind;
  planDayLabel: string | null;
  setsLogged: number;
};

export const createWorkoutsApi = (http: HttpClient) => ({
  /**
   * Start a session. Pass planDayId to begin the guided workout for that plan day;
   * omit it for a freestyle (off-plan) session. The backend is idempotent for a
   * guided day already started today — it returns the existing session.
   */
  startWorkout: (opts?: { notes?: string; planDayId?: string }) =>
    http.request<WorkoutSession>({
      method: "POST",
      path: "/workouts",
      body: { notes: opts?.notes, planDayId: opts?.planDayId },
    }),
  getWorkouts: () => http.request<WorkoutSession[]>({ method: "GET", path: "/workouts" }),
  /** The current unfinished session, if any — null when nothing is in progress. */
  getActiveWorkout: () =>
    http.request<ActiveWorkout | null>({ method: "GET", path: "/workouts/active" }),
  getWorkout: (id: string) =>
    http.request<WorkoutSessionDetail>({ method: "GET", path: `/workouts/${id}` }),
  finishWorkout: (id: string, notes?: string) =>
    http.request<WorkoutSession>({
      method: "PATCH",
      path: `/workouts/${id}/finish`,
      body: { notes },
    }),
  deleteAllWorkouts: async (): Promise<void> => {
    await http.request<unknown>({ method: "DELETE", path: "/workouts" });
  },
  updateSessionNotes: async (id: string, notes: string): Promise<void> => {
    await http.request<unknown>({
      method: "PATCH",
      path: `/workouts/${id}/notes`,
      body: { notes },
    });
  },
  logSets: (sessionId: string, sets: CreateSetInput[]) =>
    http.request<WorkoutSet[]>({
      method: "POST",
      path: `/workouts/${sessionId}/sets`,
      body: { sets },
    }),
});
