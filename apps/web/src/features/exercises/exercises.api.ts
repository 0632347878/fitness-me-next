import type { Exercise } from "@fitness-me/shared/api";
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

/**
 * Every exercise, for the pickers: the API returns at most 100 per page.
 * One failed page fails the whole call, so a partial list is never shown.
 */
export async function getAllExercises(lang: string): Promise<Exercise[]> {
  const first = await getExercises({ limit: 100, page: 1, lang });
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, first.pages - 1) }, (_, i) =>
      getExercises({ limit: 100, page: i + 2, lang }),
    ),
  );
  return [first, ...rest].flatMap((page) => page.items);
}
