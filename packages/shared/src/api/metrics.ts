import type { HttpClient } from "../http";

export type BodyMetric = {
  id: string;
  date: string;
  weight: number | null;
  bodyFat: number | null;
  muscleMass: number | null;
  notes: string | null;
};

export const createMetricsApi = (http: HttpClient) => ({
  getMetrics: () => http.request<BodyMetric[]>({ method: "GET", path: "/metrics" }),
  logMetric: (data: {
    date: string;
    weight?: number;
    bodyFat?: number;
    muscleMass?: number;
    notes?: string;
  }) => http.request<BodyMetric>({ method: "POST", path: "/metrics", body: data }),
});
