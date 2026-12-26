import { act, fireEvent, screen, waitFor } from "expo-router/testing-library";

import { queryClient } from "../lib/query-client";
import { setPref } from "../lib/prefs";
import { mockApi, profile, renderApp, resetApp, seedTokens, user, type Call } from "../test/helpers";

const exercise = { id: "e1", name: "Bench Press", category: "STRENGTH" };
const slot = {
  exerciseId: "e1",
  name: "Bench Press",
  nameRu: "Жим лёжа",
  category: "STRENGTH",
  muscleGroups: ["chest"],
  order: 1,
  sets: 2,
  repsMin: 8,
  repsMax: 10,
  rpe: null,
  restSec: 90,
  targetWeight: null,
  notes: null,
};

type LoggedSet = { id: string; setNumber: number; exercise: typeof exercise };

// Small in-memory server for one guided session.
function guidedApi(overrides: Parameters<typeof mockApi>[0] = {}) {
  const sets: LoggedSet[] = [];
  const session = () => ({
    id: "w1",
    startedAt: new Date().toISOString(),
    finishedAt: null,
    notes: null,
    kind: "guided",
    planDayId: "d1",
    planLabel: "Upper A",
    sets: [...sets],
    prescribed: [slot],
  });
  return mockApi({
    "GET /auth/me": { body: user },
    "GET /workouts": () => ({ body: [session()] }),
    "GET /workouts/w1": () => ({ body: session() }),
    "GET /workouts/active": { body: null },
    "PATCH /workouts/w1/finish": { body: {} },
    "POST /workouts/w1/sets": (call: Call) => {
      const added = (call.body?.sets as { setNumber: number }[]).map((set) => ({
        ...set,
        id: `s${set.setNumber}`,
        exercise,
      }));
      sets.push(...added);
      return { body: added };
    },
    ...overrides,
  });
}

const press = async (name: string) => {
  const button = await screen.findByRole("button", { name });
  await act(async () => {
    fireEvent.press(button);
  });
};
const type = (label: string, value: string) =>
  act(async () => {
    fireEvent.changeText(screen.getByLabelText(label), value);
  });

afterEach(resetApp);

describe("onboarding gate", () => {
  it("sends a user without a profile to onboarding", async () => {
    seedTokens();
    mockApi({ "GET /auth/me": { body: user }, "GET /users/me/profile": { body: null } });
    renderApp();
    await waitFor(() => expect(screen).toHavePathname("/onboarding"));
    expect(await screen.findByText("Your sport")).toBeTruthy();
  });
});

describe("guided workout", () => {
  it("logs only the confirmed sets, with a decimal comma, and updates the progress", async () => {
    seedTokens();
    const api = guidedApi();
    renderApp("/workouts/w1");
    await press("Bench Press, 0/2");
    await type("Set 1, kg", "72,5");
    await press("Confirm Set 1");
    await press("Log Sets");

    expect(await screen.findByRole("button", { name: "Bench Press, 1/2" })).toBeTruthy();
    const sent = api.calls.find((c) => c.url === "/workouts/w1/sets")?.body;
    expect(sent).toEqual({ sets: [{ exerciseId: "e1", setNumber: 1, reps: 8, weight: 72.5 }] });
    // The second prescribed row is still there to fill in.
    expect(screen.getByLabelText("Set 1, reps").props.value).toBe("8");
  });

  it("saves confirmed sets before finishing", async () => {
    seedTokens();
    const api = guidedApi();
    renderApp("/workouts/w1");
    await press("Bench Press, 0/2");
    await press("Confirm Set 1");
    await press("Finish");
    await waitFor(() => expect(api.count("PATCH /workouts/w1/finish")).toBe(1));
    const urls = api.calls.map((c) => `${c.method} ${c.url}`);
    expect(urls).toContain("POST /workouts/w1/sets");
    expect(urls.indexOf("POST /workouts/w1/sets")).toBeLessThan(
      urls.indexOf("PATCH /workouts/w1/finish"),
    );
  });

  it("keeps the typed sets and shows the error when saving fails", async () => {
    seedTokens();
    guidedApi({
      "POST /workouts/w1/sets": { status: 500, body: { message: "Database is down" } },
    });
    renderApp("/workouts/w1");
    await press("Bench Press, 0/2");
    await type("Set 1, kg", "60");
    await press("Confirm Set 1");
    await press("Log Sets");
    expect(await screen.findByText("Database is down")).toBeTruthy();
    expect(screen.getByLabelText("Set 1, kg").props.value).toBe("60");
  });

  it("never gives a new row the number of a logged set", async () => {
    seedTokens();
    const api = guidedApi();
    renderApp("/workouts/w1");
    await press("Bench Press, 0/2");
    await press("Confirm Set 2"); // number 1 stays unlogged
    await press("Log Sets");
    await screen.findByRole("button", { name: "Bench Press, 1/2" });
    await press("Add set");
    await press("Confirm Set 1");
    await press("Confirm Set 2");
    await press("Log Sets");
    await waitFor(() => expect(api.count("POST /workouts/w1/sets")).toBe(2));
    const numbers = api.calls
      .filter((c) => c.url === "/workouts/w1/sets")
      .flatMap((c) => (c.body?.sets as { setNumber: number }[]).map((set) => set.setNumber));
    expect(numbers).toEqual([2, 1, 3]);
  });

  it("saves a typed set on Finish without the check, but not pre-filled ones", async () => {
    seedTokens();
    const api = guidedApi();
    renderApp("/workouts/w1");
    await press("Bench Press, 0/2");
    await type("Set 1, kg", "60");
    await press("Bench Press, 0/2"); // tapping the open exercise keeps the rows
    await press("Finish");
    await waitFor(() => expect(api.count("PATCH /workouts/w1/finish")).toBe(1));
    expect(api.calls.find((c) => c.url === "/workouts/w1/sets")?.body).toEqual({
      sets: [{ exerciseId: "e1", setNumber: 1, reps: 8, weight: 60 }],
    });
  });
});

describe("sign-out", () => {
  it("does not show the previous account's data to the next one", async () => {
    seedTokens();
    queryClient.setQueryData(["workouts"], [{ id: "of-user-a" }]);
    mockApi({
      "GET /auth/me": { status: 401, body: {} },
      "GET /users/me/profile": { status: 401, body: {} },
      "POST /auth/refresh": { status: 401, body: {} },
    });
    renderApp();
    await waitFor(() => expect(screen).toHavePathname("/login"));
    expect(queryClient.getQueryData(["workouts"])).toBeUndefined();
  });
});

describe("weak network", () => {
  it("keeps typed sets when the profile is refetched after a failed start", async () => {
    seedTokens();
    let answer: () => void = () => {};
    let requests = 0;
    guidedApi({
      "GET /users/me/profile": async () => {
        requests += 1;
        if (requests <= 2) throw new TypeError("Network request failed"); // first try + retry
        await new Promise<void>((resolve) => {
          answer = resolve;
        });
        return { body: profile };
      },
    });
    renderApp("/workouts/w1");
    const slotButton = await screen.findByRole(
      "button",
      { name: "Bench Press, 0/2" },
      { timeout: 5000 },
    );
    await act(async () => {
      fireEvent.press(slotButton);
    });
    await type("Set 1, kg", "60");
    await act(async () => {
      void queryClient.refetchQueries({ queryKey: ["users", "me", "profile"] });
    });
    expect(requests).toBe(3);
    expect(screen.getByLabelText("Set 1, kg").props.value).toBe("60");
    await act(async () => answer());
    expect(screen.getByLabelText("Set 1, kg").props.value).toBe("60");
  });

  it("sends a language chosen offline on the next start", async () => {
    seedTokens();
    await setPref("lang", "ru");
    await setPref("langPending", "1");
    const api = mockApi({
      "GET /auth/me": { body: user },
      "GET /users/me": { body: { ...user, lang: "en" } },
      "PATCH /users/me": { body: {} },
    });
    renderApp();
    await waitFor(() => expect(api.count("PATCH /users/me")).toBe(1));
    expect(api.calls.find((c) => c.method === "PATCH")?.body).toEqual({ lang: "ru" });
    expect(await screen.findByRole("button", { name: "Тренировки" })).toBeTruthy();
  });
});
