import { api } from "@/lib/api";

export type {
  BodyMetric,
} from "@fitness-me/shared/api";

export const {
  getMetrics,
  logMetric,
} = api.metrics;
