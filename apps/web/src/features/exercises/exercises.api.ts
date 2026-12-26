import { api } from "@/lib/api";

export type {
  CreateExercisePayload,
  Exercise,
  ExerciseFilterOptions,
  ExercisesPage,
  ExercisesQuery,
} from "@fitness-me/shared/api";

export const {
  getExercises,
  getExercise,
  getEquipmentList,
  getExerciseFilterOptions,
  getAlternatives,
  createExercise,
  updateExercise,
  deleteExercise,
  setAlternatives,
} = api.exercises;
