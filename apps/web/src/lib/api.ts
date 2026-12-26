import { createApi } from "@fitness-me/shared/api";
import type { HttpClient, HttpRequest } from "@fitness-me/shared/http";

import { apiClient } from "@/lib/api-client";

// Runs the shared API functions on the web axios instance, so auth headers,
// token refresh and error types stay those of `api-client.ts`.
const http: HttpClient = {
  async request<T>({ method, path, params, body, headers }: HttpRequest) {
    const res = await apiClient.request<T>({ method, url: path, params, data: body, headers });
    return res.data;
  },
};

export const api = createApi(http);
