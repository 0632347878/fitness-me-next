// Ported from apps/web/src/features/dashboard/dashboard.api.ts.
import { api } from "../../lib/api";

export type {
  DashboardStats,
  RecentWorkout,
} from "@fitness-me/shared/api";

export const {
  getDashboardStats,
} = api.dashboard;
