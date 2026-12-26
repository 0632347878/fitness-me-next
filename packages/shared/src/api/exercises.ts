import type { HttpClient } from "../http";

export type ExerciseCategory = "STRENGTH" | "CARDIO" | "FLEXIBILITY" | "MOBILITY";

export type Exercise = {
  id: string;
  name: string;
  nameRu: string | null;
  category: ExerciseCategory;
  muscleGroups: string[];
  secondaryMuscles: string[];
  equipment: string[];
  injuryFlags: string[];
  instructions: string | null;
  gifUrl: string | null;
  bodyPart: string | null;
  mechanic: string | null;
  force: string | null;
  difficulty: string | null;
  caloriesPerMin: number | null;
  externalId: string | null;
  alternatives?: Exercise[];
};

export type ExercisesPage = {
  items: Exercise[];
  total: number;
  page: number;
  limit: number;
  pages: number;
};

export type ExercisesQuery = {
  search?: string;
  category?: string;
  equipment?: string;
  bodyPart?: string;
  mechanic?: string;
  force?: string;
  difficulty?: string;
  muscleGroup?: string;
  page?: number;
  limit?: number;
  lang?: string;
};

export type ExerciseFilterOptions = {
  difficulties: string[];
  muscleGroups: string[];
  equipment: string[];
};

export type CreateExercisePayload = {
  name: string;
  nameRu?: string;
  category: string;
  muscleGroups: string[];
  equipment: string[];
  injuryFlags?: string[];
  instructions?: string;
  gifUrl?: string;
  bodyPart?: string;
  mechanic?: string;
  force?: string;
  difficulty?: string;
  caloriesPerMin?: number;
};

export const createExercisesApi = (http: HttpClient) => ({
  getExercises: (params: ExercisesQuery) =>
    http.request<ExercisesPage>({ method: "GET", path: "/exercises", params }),
  getExercise: (id: string) =>
    http.request<Exercise>({ method: "GET", path: `/exercises/${id}` }),
  getEquipmentList: () =>
    http.request<string[]>({ method: "GET", path: "/exercises/equipment" }),
  getExerciseFilterOptions: () =>
    http.request<ExerciseFilterOptions>({ method: "GET", path: "/exercises/filter-options" }),
  /** `equipment` is required on purpose — a silent default is how "No equipment?"
   *  ended up serving dumbbell exercises. The caller must state what it means. */
  getAlternatives: (id: string, equipment: string) =>
    http.request<Exercise[]>({
      method: "GET",
      path: `/exercises/${id}/alternatives`,
      params: { equipment },
    }),

  // Admin CRUD
  createExercise: (data: CreateExercisePayload) =>
    http.request<Exercise>({ method: "POST", path: "/exercises", body: data }),
  updateExercise: (id: string, data: Partial<CreateExercisePayload>) =>
    http.request<Exercise>({ method: "PATCH", path: `/exercises/${id}`, body: data }),
  deleteExercise: async (id: string): Promise<void> => {
    await http.request<unknown>({ method: "DELETE", path: `/exercises/${id}` });
  },
  setAlternatives: (id: string, alternativeIds: string[]) =>
    http.request<Exercise>({
      method: "PUT",
      path: `/exercises/${id}/alternatives`,
      body: { alternativeIds },
    }),
});
