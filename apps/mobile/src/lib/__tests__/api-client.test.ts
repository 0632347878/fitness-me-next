// Tests for the mobile `HttpClient` adapter (`http` in lib/api-client.ts).
import { api } from "../api";
import { ApiError, http, setUnauthorizedHandler } from "../api-client";
import {
  mockApi,
  resetSession,
  seedTokens,
  storedTokens,
  tokens,
} from "../../test/helpers";

beforeEach(async () => {
  await resetSession();
});

// Raw response for cases `mockApi` cannot express (empty body).
function mockResponse(status: number, text: string) {
  global.fetch = jest.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    text: async () => text,
    json: async () => JSON.parse(text),
  })) as unknown as typeof fetch;
}

describe("query string", () => {
  it("encodes values, skips null and undefined, keeps empty strings", async () => {
    const mock = mockApi({
      "GET /exercises?search=a%20%26%20b&category=&page=0&all=false": { body: [] },
    });
    await http.request({
      method: "GET",
      path: "/exercises",
      params: {
        search: "a & b",
        category: "",
        page: 0,
        all: false,
        skip: undefined,
        none: null,
      },
    });
    expect(mock.calls).toHaveLength(1);
  });

  it("adds no `?` when every param is skipped", async () => {
    const mock = mockApi({ "GET /exercises": { body: [] } });
    await http.request({ method: "GET", path: "/exercises", params: { search: undefined } });
    expect(mock.calls).toHaveLength(1);
  });
});

describe("request body", () => {
  it("is sent as JSON only when defined", async () => {
    mockApi({
      "POST /with": { body: {} },
      "POST /without": { body: {} },
    });
    await http.request({ method: "POST", path: "/with", body: {} });
    await http.request({ method: "POST", path: "/without" });

    const [withBody, withoutBody] = (global.fetch as jest.Mock).mock.calls.map(
      ([, init]) => init as RequestInit,
    );
    expect(withBody.body).toBe("{}");
    expect(withoutBody).not.toHaveProperty("body");
    // Fastify answers 400 to an empty body that is declared as JSON.
    expect(withBody.headers).toHaveProperty("Content-Type", "application/json");
    expect(withoutBody.headers).not.toHaveProperty("Content-Type");
  });
});

describe("response", () => {
  it.each([
    [204, ""],
    [200, ""],
  ])("resolves to null for status %i with an empty body", async (status, text) => {
    mockResponse(status, text);
    await expect(http.request({ method: "DELETE", path: "/things/1" })).resolves.toBeNull();
  });

  it("resolves to the parsed JSON body", async () => {
    mockResponse(200, '{"id":"1"}');
    await expect(http.request({ method: "GET", path: "/things/1" })).resolves.toEqual({ id: "1" });
  });

  it.each([
    ["a string message", { message: "Nope" }, "Nope", "Nope"],
    ["a list of messages", { message: ["a", "b"] }, "a, b", "a, b"],
    ["no message", {}, "Request failed (400)", undefined],
  ])("rejects with ApiError for %s", async (_, body, message, serverMessage) => {
    mockApi({ "GET /things": { status: 400, body } });
    const error = await http
      .request({ method: "GET", path: "/things" })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, message, serverMessage });
  });
});

describe("auth", () => {
  it("lets logout override the Authorization header", async () => {
    seedTokens();
    const mock = mockApi({ "POST /auth/logout": { body: {} } });
    await api.auth.logout({ accessToken: "captured" });
    expect(mock.calls[0].headers.Authorization).toBe("Bearer captured");
  });

  it("refreshes once for concurrent 401s and retries with the same params", async () => {
    seedTokens();
    const protectedRoute = ({ headers }: { headers: Record<string, string> }) =>
      headers.Authorization === "Bearer access-2"
        ? { body: { ok: true } }
        : { status: 401 };
    const mock = mockApi({
      "GET /workouts?page=1": protectedRoute,
      "GET /metrics": protectedRoute,
      "POST /auth/refresh": {
        body: { accessToken: "access-2", refreshToken: "refresh-2" },
      },
    });

    await expect(
      Promise.all([
        http.request({ method: "GET", path: "/workouts", params: { page: 1 } }),
        http.request({ method: "GET", path: "/metrics" }),
      ]),
    ).resolves.toEqual([{ ok: true }, { ok: true }]);
    expect(mock.count("POST /auth/refresh")).toBe(1);
    expect(mock.count("GET /workouts?page=1")).toBe(2);
    expect(storedTokens()).toEqual({ accessToken: "access-2", refreshToken: "refresh-2" });
  });

  it("does not refresh on a 401 from /auth/login", async () => {
    seedTokens();
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    const mock = mockApi({ "POST /auth/login": { status: 401 } });
    await expect(api.auth.login({ email: "a@b.c", password: "x" })).rejects.toMatchObject({
      status: 401,
    });
    expect(mock.count("POST /auth/refresh")).toBe(0);
    expect(onUnauthorized).not.toHaveBeenCalled();
    expect(storedTokens().accessToken).toBe(tokens.accessToken);
  });
});
