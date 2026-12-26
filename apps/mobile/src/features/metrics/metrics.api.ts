// Ported from apps/web/src/features/metrics/metrics.api.ts.
import { api } from "../../lib/api";

export type {
  BodyMetric,
} from "@fitness-me/shared/api";

export const {
  getMetrics,
  logMetric,
} = api.metrics;
