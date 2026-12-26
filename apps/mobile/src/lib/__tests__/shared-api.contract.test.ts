// Contract with the web app: every shared API function must send the same
// method, path, params and body as its original in apps/web/src/features/*/*.api.ts
// (users.* come from apps/web/src/lib/lang-context.tsx).
import { createApi, type Api } from "@fitness-me/shared/api";
import type { HttpClient, HttpRequest } from "@fitness-me/shared/http";
import { queryKeys } from "@fitness-me/shared/query-keys";

function recordingApi(response: unknown = {}) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      return response as T;
    },
  };
  return { api: createApi(http), calls };
}

type Case = [name: string, call: (api: Api) => Promise<unknown>, expected: HttpRequest];

const credentials = { email: "a@b.co", password: "password1" };
const registration = { ...credentials, name: "Ann" };
const exerciseQuery = { search: "press", category: "STRENGTH", page: 2, limit: 20, lang: "ru" };
const exercisePayload = {
  name: "Press",
  category: "STRENGTH",
  muscleGroups: ["chest"],
  equipment: ["barbell"],
};
const set = { exerciseId: "e1", setNumber: 1, reps: 8, weight: 60, substituteFor: "e2" };
const metric = { date: "2026-12-26", weight: 80 };
const recommend = { experienceLevel: "BEGINNER" as const, daysPerWeek: 3, sport: "run" };
const profile = { sport: "run", heightCm: 180 };

const cases: Case[] = [
  [
    "auth.register",
    (api) => api.auth.register(registration),
    { method: "POST", path: "/auth/register", body: registration },
  ],
  [
    "auth.login",
    (api) => api.auth.login(credentials),
    { method: "POST", path: "/auth/login", body: credentials },
  ],
  ["auth.getMe", (api) => api.auth.getMe(), { method: "GET", path: "/auth/me" }],
  ["auth.logout", (api) => api.auth.logout(), { method: "POST", path: "/auth/logout" }],
  [
    "auth.logout with a token",
    (api) => api.auth.logout({ accessToken: "t1" }),
    { method: "POST", path: "/auth/logout", headers: { Authorization: "Bearer t1" } },
  ],
  [
    "dashboard.getDashboardStats",
    (api) => api.dashboard.getDashboardStats(),
    { method: "GET", path: "/dashboard/stats" },
  ],
  [
    "workouts.startWorkout",
    (api) => api.workouts.startWorkout({ notes: "n", planDayId: "d1" }),
    { method: "POST", path: "/workouts", body: { notes: "n", planDayId: "d1" } },
  ],
  [
    "workouts.startWorkout freestyle",
    (api) => api.workouts.startWorkout(),
    { method: "POST", path: "/workouts", body: { notes: undefined, planDayId: undefined } },
  ],
  [
    "workouts.getWorkouts",
    (api) => api.workouts.getWorkouts(),
    { method: "GET", path: "/workouts" },
  ],
  [
    "workouts.getActiveWorkout",
    (api) => api.workouts.getActiveWorkout(),
    { method: "GET", path: "/workouts/active" },
  ],
  [
    "workouts.getWorkout",
    (api) => api.workouts.getWorkout("w1"),
    { method: "GET", path: "/workouts/w1" },
  ],
  [
    "workouts.finishWorkout",
    (api) => api.workouts.finishWorkout("w1", "done"),
    { method: "PATCH", path: "/workouts/w1/finish", body: { notes: "done" } },
  ],
  [
    "workouts.finishWorkout without notes",
    (api) => api.workouts.finishWorkout("w1"),
    { method: "PATCH", path: "/workouts/w1/finish", body: { notes: undefined } },
  ],
  [
    "workouts.deleteAllWorkouts",
    (api) => api.workouts.deleteAllWorkouts(),
    { method: "DELETE", path: "/workouts" },
  ],
  [
    "workouts.updateSessionNotes",
    (api) => api.workouts.updateSessionNotes("w1", ""),
    { method: "PATCH", path: "/workouts/w1/notes", body: { notes: "" } },
  ],
  [
    "workouts.logSets",
    (api) => api.workouts.logSets("w1", [set]),
    { method: "POST", path: "/workouts/w1/sets", body: { sets: [set] } },
  ],
  [
    "exercises.getExercises",
    (api) => api.exercises.getExercises(exerciseQuery),
    { method: "GET", path: "/exercises", params: exerciseQuery },
  ],
  [
    "exercises.getExercise",
    (api) => api.exercises.getExercise("e1"),
    { method: "GET", path: "/exercises/e1" },
  ],
  [
    "exercises.getEquipmentList",
    (api) => api.exercises.getEquipmentList(),
    { method: "GET", path: "/exercises/equipment" },
  ],
  [
    "exercises.getExerciseFilterOptions",
    (api) => api.exercises.getExerciseFilterOptions(),
    { method: "GET", path: "/exercises/filter-options" },
  ],
  [
    "exercises.getAlternatives",
    (api) => api.exercises.getAlternatives("e1", "none"),
    { method: "GET", path: "/exercises/e1/alternatives", params: { equipment: "none" } },
  ],
  [
    "exercises.createExercise",
    (api) => api.exercises.createExercise(exercisePayload),
    { method: "POST", path: "/exercises", body: exercisePayload },
  ],
  [
    "exercises.updateExercise",
    (api) => api.exercises.updateExercise("e1", { name: "Row" }),
    { method: "PATCH", path: "/exercises/e1", body: { name: "Row" } },
  ],
  [
    "exercises.deleteExercise",
    (api) => api.exercises.deleteExercise("e1"),
    { method: "DELETE", path: "/exercises/e1" },
  ],
  [
    "exercises.setAlternatives",
    (api) => api.exercises.setAlternatives("e1", ["e2"]),
    { method: "PUT", path: "/exercises/e1/alternatives", body: { alternativeIds: ["e2"] } },
  ],
  ["metrics.getMetrics", (api) => api.metrics.getMetrics(), { method: "GET", path: "/metrics" }],
  [
    "metrics.logMetric",
    (api) => api.metrics.logMetric(metric),
    { method: "POST", path: "/metrics", body: metric },
  ],
  [
    "programs.getPrograms",
    (api) => api.programs.getPrograms(),
    { method: "GET", path: "/programs" },
  ],
  [
    "programs.getRecommendedPrograms",
    (api) => api.programs.getRecommendedPrograms(recommend),
    { method: "GET", path: "/programs/recommend", params: recommend },
  ],
  [
    "programs.getMyProgram",
    (api) => api.programs.getMyProgram(),
    { method: "GET", path: "/programs/me" },
  ],
  [
    "programs.assignProgram",
    (api) => api.programs.assignProgram("p1"),
    { method: "POST", path: "/programs/me", body: { templateId: "p1" } },
  ],
  [
    "programs.getProgram",
    (api) => api.programs.getProgram("ppl"),
    { method: "GET", path: "/programs/ppl" },
  ],
  [
    "programs.getUserProfile",
    (api) => api.programs.getUserProfile(),
    { method: "GET", path: "/users/me/profile" },
  ],
  [
    "programs.updateUserProfile",
    (api) => api.programs.updateUserProfile(profile),
    { method: "PATCH", path: "/users/me/profile", body: profile },
  ],
  [
    "plans.generatePlan",
    (api) => api.plans.generatePlan(),
    { method: "POST", path: "/plans/generate" },
  ],
  ["plans.getMyPlan", (api) => api.plans.getMyPlan(), { method: "GET", path: "/plans/me" }],
  [
    "plans.getTodayWorkout",
    (api) => api.plans.getTodayWorkout(),
    { method: "GET", path: "/plans/me/today" },
  ],
  [
    "plans.startTodayWorkout",
    (api) => api.plans.startTodayWorkout(),
    { method: "POST", path: "/plans/me/start-today" },
  ],
  ["users.getMe", (api) => api.users.getMe(), { method: "GET", path: "/users/me" }],
  [
    "users.updateMe",
    (api) => api.users.updateMe({ lang: "ru" }),
    { method: "PATCH", path: "/users/me", body: { lang: "ru" } },
  ],
];

describe("shared API contract", () => {
  it.each(cases)("%s", async (_name, call, expected) => {
    const { api, calls } = recordingApi();
    await call(api);
    // Strict: `{}` and `{ notes: undefined }` differ, as do absent and undefined `body`.
    expect(calls).toStrictEqual([expected]);
  });

  it.each<[string, (api: Api) => Promise<unknown>]>([
    ["workouts.startWorkout", (api) => api.workouts.startWorkout()],
    ["workouts.finishWorkout", (api) => api.workouts.finishWorkout("w1")],
  ])("%s without arguments puts an empty object on the wire", async (_name, call) => {
    const { api, calls } = recordingApi();
    await call(api);
    expect(JSON.stringify(calls[0].body)).toBe("{}");
  });

  it("covers every function", () => {
    const { api } = recordingApi();
    const all = Object.entries(api).flatMap(([domain, functions]) =>
      Object.keys(functions).map((name) => `${domain}.${name}`),
    );
    const covered = new Set(cases.map(([name]) => name.split(" ")[0]));
    expect(all.filter((name) => !covered.has(name))).toEqual([]);
  });

  it("resolves with the response body", async () => {
    const body = [{ id: "m1" }];
    const { api } = recordingApi(body);
    await expect(api.metrics.getMetrics()).resolves.toBe(body);
  });
});

describe("shared query keys", () => {
  const query = { search: "press" };

  it.each<[string, readonly unknown[], unknown[]]>([
    ["me", queryKeys.me, ["me"]],
    ["dashboardStats", queryKeys.dashboardStats, ["dashboard-stats"]],
    ["metrics", queryKeys.metrics, ["metrics"]],
    ["userProfile", queryKeys.userProfile, ["users", "me", "profile"]],
    ["workouts.all", queryKeys.workouts.all, ["workouts"]],
    ["workouts.active", queryKeys.workouts.active, ["workouts", "active"]],
    ["workouts.detail", queryKeys.workouts.detail("w1"), ["workout", "w1"]],
    ["exercises.all", queryKeys.exercises.all, ["exercises"]],
    ["exercises.list", queryKeys.exercises.list(query), ["exercises", query]],
    ["exercises.detail", queryKeys.exercises.detail("e1"), ["exercises", "e1"]],
    [
      "exercises.alternatives",
      queryKeys.exercises.alternatives("e1", "none"),
      ["exercises", "e1", "alternatives", "none"],
    ],
    ["exercises.equipment", queryKeys.exercises.equipment, ["exercises", "equipment"]],
    [
      "exercises.filterOptions",
      queryKeys.exercises.filterOptions,
      ["exercises", "filter-options"],
    ],
    ["exercises.unpaginated", queryKeys.exercises.unpaginated, ["exercises", "all"]],
    ["exercises.allByLang", queryKeys.exercises.allByLang("ru"), ["exercises-all", "ru"]],
    ["programs.all", queryKeys.programs.all, ["programs"]],
    ["programs.mine", queryKeys.programs.mine, ["programs", "me"]],
    ["programs.recommend", queryKeys.programs.recommend(null), ["programs", "recommend", null]],
    [
      "programs.onboardingRecommend",
      queryKeys.programs.onboardingRecommend("BEGINNER", "run", 3),
      ["programs", "recommend", "BEGINNER", "run", 3],
    ],
    ["plans.all", queryKeys.plans.all, ["plans"]],
    ["plans.mine", queryKeys.plans.mine, ["plans", "me"]],
    ["plans.today", queryKeys.plans.today, ["plans", "me", "today"]],
  ])("%s", (_name, actual, expected) => {
    expect(actual).toEqual(expected);
  });
});
