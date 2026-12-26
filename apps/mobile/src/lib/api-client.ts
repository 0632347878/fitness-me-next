import type { AuthTokens } from "@fitness-me/shared/auth";
import type { HttpClient, HttpRequest, QueryParams } from "@fitness-me/shared/http";

import { env } from "./env";
import { deleteToken, getToken, setToken } from "./token-storage";

const API_URL = env.apiUrl;
// Thrown for every non-OK API response. `message` is the server message when
// there is one, otherwise "Request failed (status)"; `serverMessage` is set only
// when the server sent a message (web reads `error.response.data.message`).
export class ApiError extends Error {
  status: number;
  serverMessage?: string;

  constructor(message: string, status: number, serverMessage?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.serverMessage = serverMessage;
  }
}

let refreshPromise: Promise<string | null> | null = null;
let onUnauthorized: (() => void) | undefined;

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

export async function saveTokens(tokens: Pick<AuthTokens, "accessToken" | "refreshToken">) {
  await Promise.all([
    setToken("accessToken", tokens.accessToken),
    setToken("refreshToken", tokens.refreshToken),
  ]);
}

export async function clearTokens() {
  await Promise.all([
    deleteToken("accessToken"),
    deleteToken("refreshToken"),
    deleteToken("onboarded"),
    deleteToken("langPending"),
  ]);
}

async function refreshAccessToken() {
  const refreshToken = await getToken("refreshToken");
  if (!refreshToken) return null;
  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Token refresh failed (${response.status})`);
  const tokens = (await response.json()) as Pick<AuthTokens, "accessToken" | "refreshToken">;
  await saveTokens(tokens);
  return tokens.accessToken;
}

function toQueryString(params: QueryParams = {}) {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join("&");
  return query ? `?${query}` : "";
}

async function request<T>(options: HttpRequest, retry = true): Promise<T> {
  const { method, path, params, body, headers } = options;
  const token = await getToken("accessToken");
  const response = await fetch(`${API_URL}${path}${toQueryString(params)}`, {
    method,
    headers: {
      // Fastify rejects an empty body that is declared as JSON (400).
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const canRefresh = path === "/auth/me" || !path.startsWith("/auth/");
  if (response.status === 401 && canRefresh) {
    if (retry) {
      const currentToken = await getToken("accessToken");
      if (currentToken && currentToken !== token) return request<T>(options, false);

      refreshPromise ??= refreshAccessToken().finally(() => { refreshPromise = null; });
      if (await refreshPromise) return request<T>(options, false);
    }

    if (token === await getToken("accessToken")) {
      await clearTokens();
      onUnauthorized?.();
    }
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({})) as { message?: string | string[] };
    const message = Array.isArray(errorBody.message)
      ? errorBody.message.join(", ")
      : errorBody.message;
    throw new ApiError(message ?? `Request failed (${response.status})`, response.status, message || undefined);
  }

  // 204 and empty bodies resolve to `null`.
  const text = response.status === 204 ? "" : await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

export const http: HttpClient = { request };
