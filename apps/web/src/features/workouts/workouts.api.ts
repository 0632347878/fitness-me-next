import { api } from "@/lib/api";

export type {
  ActiveWorkout,
  CreateSetInput,
  PrescribedSlot,
  WorkoutHistory,
  WorkoutKind,
  WorkoutSession,
  WorkoutSessionDetail,
  WorkoutSet,
} from "@fitness-me/shared/api";

export const {
  startWorkout,
  getWorkouts,
  getActiveWorkout,
  getWorkout,
  finishWorkout,
  deleteAllWorkouts,
  updateSessionNotes,
  logSets,
} = api.workouts;
