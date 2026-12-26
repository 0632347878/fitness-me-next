import type { HttpClient } from "../http";

export const createUsersApi = (http: HttpClient) => ({
  getMe: () => http.request<{ lang?: string }>({ method: "GET", path: "/users/me" }),
  updateMe: async (data: { lang?: string }): Promise<void> => {
    await http.request<unknown>({ method: "PATCH", path: "/users/me", body: data });
  },
});
