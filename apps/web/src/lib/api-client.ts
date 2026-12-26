import axios from "axios";
import { clearAuthTokens, getAccessToken, getRefreshToken, saveAuthTokens } from "./auth-storage";
import { withNext } from "./safe-next";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001",
  withCredentials: false,
});

// Sends an expired session to /login, keeping the current page as `next` so the
// user returns to it (e.g. purchase intent). The value is validated when read.
function redirectToLogin() {
  const { pathname, search } = window.location;
  // Already on an auth page: stay, so its own `next` survives and nothing reloads.
  if (pathname === "/login" || pathname === "/register") return;
  window.location.replace(withNext("/login", pathname + search));
}

// Installed PWAs restore their last session after relaunch.
if (typeof window !== "undefined") {
  apiClient.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  let isRefreshing = false;
  let queue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

  function processQueue(err: unknown, token: string | null) {
    queue.forEach((p) => (err ? p.reject(err) : p.resolve(token!)));
    queue = [];
  }

  apiClient.interceptors.response.use(
    (res) => res,
    async (error) => {
      const original = error.config;

      // Only handle 401, skip refresh endpoint itself to avoid loops
      if (error.response?.status !== 401 || original._retry ||
        (original.url?.includes("/auth/") && !original.url?.includes("/auth/me"))) {
        return Promise.reject(error);
      }

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        clearAuthTokens();
        redirectToLogin();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Queue concurrent requests while refresh is in progress
        return new Promise((resolve, reject) => {
          queue.push({
            resolve: (token) => {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(apiClient(original));
            },
            reject,
          });
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post<{ accessToken: string; refreshToken: string }>(
          `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"}/auth/refresh`,
          { refreshToken },
        );

        saveAuthTokens(data);

        apiClient.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`;
        processQueue(null, data.accessToken);

        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return apiClient(original);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        clearAuthTokens();
        redirectToLogin();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    },
  );
}

export type ApiError = { message: string; statusCode: number };

