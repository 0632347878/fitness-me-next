import { api } from "@/lib/api";

export type {
  PrescribedExercise,
  TodayWorkout,
  WorkoutPlan,
} from "@fitness-me/shared/api";

export const {
  generatePlan,
  getMyPlan,
  getTodayWorkout,
  startTodayWorkout,
} = api.plans;
