import { langParams, type HttpClient, type LangOptions } from "../http";

export type ScienceLevel = "STRONG" | "MODERATE" | "ANECDOTAL";

export type ExperienceLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export type ProgramStructure =
  | "FULL_BODY"
  | "UPPER_LOWER"
  | "PUSH_PULL_LEGS"
  | "PUSH_PULL"
  | "BRO_SPLIT"
  | "CUSTOM";

export type ProgramTemplate = {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  author: string | null;
  description: string;
  structure: ProgramStructure;
  minLevel: ExperienceLevel;
  daysPerWeek: number[];
  pros: string[];
  cons: string[];
  bestFor: string[];
  notFor: string[];
  scienceBacking: ScienceLevel;
  isActive: boolean;
  /** Russian text of the fields that differ; the fields above are English. */
  ru?: Partial<
    Pick<
      ProgramTemplate,
      "name" | "shortName" | "description" | "pros" | "cons" | "bestFor" | "notFor"
    >
  > | null;
};

/** The program with its texts in the given language. */
export function localizeProgram<T extends ProgramTemplate>(program: T, lang: string): T {
  return lang === "ru" && program.ru ? { ...program, ...program.ru } : program;
}

export type RecReason = "LEVEL_MATCH" | "LEVEL_OK" | "DAYS_EXACT" | "DAYS_RANGE" | "SPORT_FIT";

export type RecommendedProgram = ProgramTemplate & { _score: number; _levelRank: number; _reasons: RecReason[] };

export type RecommendParams = {
  experienceLevel: ExperienceLevel;
  daysPerWeek?: number;
  sport?: string;
};

export type UserProfile = {
  id: string;
  userId: string;
  experienceLevel: ExperienceLevel;
  somatotype: string | null;
  injuryFlags: string[];
  availableEquipment: string[];
  preferDumbbell: boolean;
  sport: string | null;
  targetDate: string | null;
  heightCm: number | null;
  weightKg: number | null;
  programTemplate: ProgramTemplate | null;
};

export type UpdateProfileInput = Partial<{
  experienceLevel: ExperienceLevel;
  sport: string;
  availableEquipment: string[];
  injuryFlags: string[];
  preferDumbbell: boolean;
  targetDate: string;
  heightCm: number;
  weightKg: number;
}>;

export const createProgramsApi = (http: HttpClient) => ({
  // Programs
  getPrograms: (options?: LangOptions) =>
    http.request<ProgramTemplate[]>({ method: "GET", path: "/programs", ...langParams(options) }),
  getRecommendedPrograms: (params: RecommendParams, options?: LangOptions) =>
    http.request<RecommendedProgram[]>({
      method: "GET",
      path: "/programs/recommend",
      params: { ...params, ...langParams(options).params },
    }),
  getMyProgram: (options?: LangOptions) =>
    http.request<ProgramTemplate | null>({ method: "GET", path: "/programs/me", ...langParams(options) }),
  assignProgram: async (templateId: string, options?: LangOptions): Promise<void> => {
    await http.request<unknown>({
      method: "POST",
      path: "/programs/me",
      body: { templateId },
      ...langParams(options),
    });
  },
  getProgram: (idOrSlug: string, options?: LangOptions) =>
    http.request<ProgramTemplate>({ method: "GET", path: `/programs/${idOrSlug}`, ...langParams(options) }),

  // User profile
  getUserProfile: (options?: LangOptions) =>
    http.request<UserProfile | null>({ method: "GET", path: "/users/me/profile", ...langParams(options) }),
  updateUserProfile: (data: UpdateProfileInput, options?: LangOptions) =>
    http.request<UserProfile>({
      method: "PATCH",
      path: "/users/me/profile",
      body: data,
      ...langParams(options),
    }),
});
