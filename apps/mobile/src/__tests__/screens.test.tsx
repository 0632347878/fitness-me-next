import { act, fireEvent, screen, waitFor } from "expo-router/testing-library";

import { setPref } from "../lib/prefs";
import { mockApi, renderApp, resetApp, seedTokens, user } from "../test/helpers";

const press = async (name: string | RegExp) => {
  const button = await screen.findByRole("button", { name });
  await act(async () => {
    fireEvent.press(button);
  });
};
const type = (label: string, value: string) =>
  act(async () => {
    fireEvent.changeText(screen.getByLabelText(label), value);
  });

const program = {
  id: "t2",
  name: "Five by Five",
  shortName: "5x5",
  description: "Linear progression",
  structure: "FULL_BODY",
  minLevel: "BEGINNER",
  scienceBacking: "STRONG",
  daysPerWeek: [3],
  pros: [],
  cons: [],
  bestFor: [],
};

afterEach(resetApp);

describe("metrics", () => {
  const today = new Date();
  const entry = { id: "m1", date: "2026-01-05T00:00:00.000Z", weight: 80 };

  it("saves a measurement with only the filled values", async () => {
    seedTokens();
    const api = mockApi({
      "GET /auth/me": { body: user },
      "GET /metrics": { body: [entry] },
      "POST /metrics": { body: entry },
    });
    renderApp("/metrics");
    expect(await screen.findByText("5 Jan 2026")).toBeTruthy();
    await press("Log measurement");
    await type("Weight (kg)", "79,4");
    await press("Save measurement");
    await waitFor(() => expect(api.count("POST /metrics")).toBe(1));
    const pad = (n: number) => String(n).padStart(2, "0");
    expect(api.calls.find((c) => c.method === "POST")?.body).toEqual({
      date: `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`,
      weight: 79.4,
    });
    expect(await screen.findByText("✓ Saved!")).toBeTruthy();
  });

  it("does not accept an empty form or body fat above 100%", async () => {
    seedTokens();
    mockApi({ "GET /auth/me": { body: user }, "GET /metrics": { body: [] } });
    renderApp("/metrics");
    await press("Log measurement");
    const save = () => screen.getByRole("button", { name: "Save measurement" });
    expect(save()).toBeDisabled();
    await type("Body fat (%)", "120");
    expect(save()).toBeDisabled();
    await type("Body fat (%)", "18");
    expect(save()).toBeEnabled();
  });
});

describe("programs", () => {
  it.each([
    ["en", "Linear progression"],
    ["ru", "Линейная прогрессия"],
  ])("shows the program text in the chosen language: %s", async (lang, text) => {
    seedTokens();
    await setPref("lang", lang);
    const localized = { ...program, ru: { description: "Линейная прогрессия" } };
    mockApi({
      "GET /auth/me": { body: user },
      "GET /programs/recommend?experienceLevel=INTERMEDIATE&daysPerWeek=4": { body: [localized] },
    });
    renderApp("/programs");
    expect(await screen.findByText(text)).toBeTruthy();
  });

  it("saves the chosen program and offers the plan", async () => {
    seedTokens();
    const api = mockApi({
      "GET /auth/me": { body: user },
      "GET /programs": { body: [program] },
      "GET /programs/me": { body: null },
      "POST /programs/me": { body: {} },
    });
    renderApp("/programs");
    await press("All programs");
    await press("Choose program 5x5");
    await waitFor(() => expect(api.count("POST /programs/me")).toBe(1));
    expect(api.calls.find((c) => c.method === "POST")?.body).toEqual({ templateId: "t2" });
    await press("Go to plan →");
    await waitFor(() => expect(screen).toHavePathname("/dashboard"));
  });

  it("offers a retry when the list fails to load", async () => {
    seedTokens();
    mockApi({ "GET /auth/me": { body: user } });
    renderApp("/programs");
    await press("All programs");
    // The query is retried once, a second later, before the error is shown.
    expect(await screen.findByText("Try again", {}, { timeout: 5000 })).toBeTruthy();
  });
});

describe("exercises", () => {
  const squat = {
    id: "e1",
    name: "Back Squat",
    category: "STRENGTH",
    muscleGroups: ["quads"],
    equipment: ["BARBELL"],
    instructions: "Keep the back straight.",
  };

  it("opens the details from a link and closes them", async () => {
    seedTokens();
    mockApi({
      "GET /auth/me": { body: user },
      "GET /exercises?page=1&limit=20&lang=en": {
        body: { items: [squat], total: 1, page: 1, pages: 1 },
      },
      "GET /exercises/e1": { body: squat },
    });
    renderApp("/exercises?exerciseId=e1");
    expect(await screen.findByText("Keep the back straight.")).toBeTruthy();
    await press("Close exercise details");
    await waitFor(() => expect(screen.queryByText("Keep the back straight.")).toBeNull());
    expect(screen.getByText("1 exercise")).toBeTruthy();
  });
});

describe("danger zone", () => {
  it("deletes the history only after a second confirmation", async () => {
    seedTokens();
    const api = mockApi({ "GET /auth/me": { body: user }, "DELETE /workouts": { body: {} } });
    renderApp();
    const [account] = await screen.findAllByLabelText("Account");
    await act(async () => {
      fireEvent.press(account);
    });
    await press("Reset Workout History");
    expect(api.count("DELETE /workouts")).toBe(0);
    await press(/^Yes/);
    await waitFor(() => expect(api.count("DELETE /workouts")).toBe(1));
  });
});
