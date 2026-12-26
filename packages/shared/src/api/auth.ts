import type { AuthTokens, LoginInput } from "../auth";
import type { HttpClient } from "../http";

export const createAuthApi = (http: HttpClient) => ({
  register: (data: { email: string; password: string; name?: string }) =>
    http.request<AuthTokens>({ method: "POST", path: "/auth/register", body: data }),
  login: (data: LoginInput) =>
    http.request<AuthTokens>({ method: "POST", path: "/auth/login", body: data }),
  getMe: () => http.request<AuthTokens["user"]>({ method: "GET", path: "/auth/me" }),
  /** Pass `accessToken` when the stored token is already cleared at call time. */
  logout: async (options?: { accessToken?: string }): Promise<void> => {
    await http.request<unknown>({
      method: "POST",
      path: "/auth/logout",
      ...(options?.accessToken
        ? { headers: { Authorization: `Bearer ${options.accessToken}` } }
        : {}),
    });
  },
});
