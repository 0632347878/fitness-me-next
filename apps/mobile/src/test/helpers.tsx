import path from "path";

import { renderRouter } from "expo-router/testing-library";

import { clearTokens } from "../lib/api-client";
import { queryClient } from "../lib/query-client";

export const APP_DIR = path.resolve(__dirname, "../app");

const secureStore = (globalThis as { __secureStore?: Map<string, string> })
  .__secureStore as Map<string, string>;

export const user = {
  id: "u1",
  email: "denys@example.com",
  name: "Denys",
  role: "USER",
  createdAt: "2026-01-01T00:00:00.000Z",
};

export const tokens = {
  accessToken: "access-1",
  refreshToken: "refresh-1",
  user,
};

/** Profile of a user who finished onboarding. */
export const profile = {
  id: "p1",
  userId: user.id,
  experienceLevel: "INTERMEDIATE",
  injuryFlags: [],
  availableEquipment: ["DUMBBELL"],
  sport: "ski",
  programTemplate: { id: "t1", name: "Upper / Lower", shortName: "Upper/Lower" },
};

/** Handler for a request that never reaches the server. */
export const offline = (): never => {
  throw new TypeError("Network request failed");
};

export type MockResponse = { status?: number; body?: unknown };
export type Handler = (request: {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: Record<string, unknown> | undefined;
}) => MockResponse | Promise<MockResponse>;

export type Call = Parameters<Handler>[0];

// Route table keyed by "METHOD /path" (path without the API origin).
// The profile answers as onboarded unless a test overrides it; every other unmatched
// request fails like an offline device would.
export function mockApi(routes: Record<string, Handler | MockResponse>) {
  const calls: Call[] = [];
  const table: Record<string, Handler | MockResponse> = {
    "GET /users/me/profile": { body: profile },
    ...routes,
  };
  const fetchMock = jest.fn(async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    const pathname = url.replace(/^https?:\/\/[^/]+/, "");
    const method = (init?.method ?? "GET").toUpperCase();
    const call: Call = {
      url: pathname,
      method,
      headers: (init?.headers ?? {}) as Record<string, string>,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    };
    calls.push(call);
    const route = table[`${method} ${pathname}`];
    if (!route) throw new TypeError("Network request failed");
    const result = typeof route === "function" ? await route(call) : route;
    const status = result.status ?? 200;
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => result.body ?? {},
      text: async () => JSON.stringify(result.body ?? {}),
    } as Response;
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  return {
    calls,
    count: (key: string) =>
      calls.filter((c) => `${c.method} ${c.url}` === key).length,
  };
}

export function storedTokens() {
  return {
    accessToken: secureStore.get("accessToken") ?? null,
    refreshToken: secureStore.get("refreshToken") ?? null,
  };
}

export function seedTokens() {
  secureStore.set("accessToken", tokens.accessToken);
  secureStore.set("refreshToken", tokens.refreshToken);
}

/** The device remembers a finished onboarding (see lib/gates.ts). */
export function seedOnboarded() {
  secureStore.set("onboarded", "1");
}

export function resetApp() {
  secureStore.clear();
  queryClient.clear();
  jest.clearAllMocks();
}

export async function resetSession() {
  await clearTokens();
  resetApp();
}

export function renderApp(initialUrl = "/") {
  return renderRouter(APP_DIR, { initialUrl });
}
