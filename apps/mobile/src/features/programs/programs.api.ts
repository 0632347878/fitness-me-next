// Ported from apps/web/src/features/programs/programs.api.ts.
import { api } from "../../lib/api";

export type {
  ScienceLevel,
  ExperienceLevel,
  ProgramStructure,
  ProgramTemplate,
  RecReason,
  RecommendedProgram,
  RecommendParams,
  UserProfile,
  UpdateProfileInput,
} from "@fitness-me/shared/api";

export const {
  getPrograms,
  getRecommendedPrograms,
  getMyProgram,
  assignProgram,
  getProgram,
  getUserProfile,
  updateUserProfile,
} = api.programs;
