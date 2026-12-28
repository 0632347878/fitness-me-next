import { langParams, type HttpClient, type LangOptions } from "../http";

export type PrescribedExercise = {
  planExerciseId: string;
  exerciseId: string;
  name: string;
  nameRu: string | null;
  muscleGroups: string[];
  equipment: string[];
  gifUrl: string | null;
  instructions: string | null;
  prescribed: {
    sets: number;
    repsMin: number;
    repsMax: number;
    rpe: number | null;
    restSec: number;
    targetWeight: number | null;
  };
  notes: string | null;
  alternatives: { id: string; name: string; nameRu: string | null; equipment: string[] }[];
};

export type TodayWorkout = {
  plan: {
    id: string;
    templateName: string;
    templateNameRu?: string | null;
    weeks: number;
    startDate: string;
  };
  currentWeek: number;
  currentDay: number;
  dayLabel: string;
  dayId: string;
  alreadyStarted: boolean;
  sessionId: string | null;
  exercises: PrescribedExercise[];
};

export type WorkoutPlan = {
  id: string;
  templateId: string;
  template: { name: string; shortName: string };
  status: string;
  startDate: string;
  weeks: number;
  days: {
    id: string;
    weekNum: number;
    dayNum: number;
    label: string;
    exercises: {
      id: string;
      order: number;
      sets: number;
      repsMin: number;
      repsMax: number;
      rpe: number | null;
      restSec: number;
      notes: string | null;
      exercise: { id: string; name: string; nameRu: string | null; muscleGroups: string[] };
    }[];
  }[];
};

export const createPlansApi = (http: HttpClient) => ({
  generatePlan: (options?: LangOptions) =>
    http.request<WorkoutPlan>({ method: "POST", path: "/plans/generate", ...langParams(options) }),
  getMyPlan: (options?: LangOptions) =>
    http.request<WorkoutPlan | null>({ method: "GET", path: "/plans/me", ...langParams(options) }),
  getTodayWorkout: (options?: LangOptions) =>
    http.request<TodayWorkout | null>({ method: "GET", path: "/plans/me/today", ...langParams(options) }),
  startTodayWorkout: () =>
    http.request<{ id: string }>({ method: "POST", path: "/plans/me/start-today" }),
});
