import { getAllExercises } from "../../features/exercises/exercises.api";
import { exerciseFrames } from "../../features/exercises/media";
import type { WorkoutSession } from "../../features/workouts/workouts.api";
import { weeklySets } from "../../features/workouts/workouts.utils";
import { mockApi } from "../../test/helpers";
import { parseDay } from "../dates";
import { cleanDecimal, cleanInteger, toNumber } from "../numbers";

describe("numbers", () => {
  it.each([
    ["72,5", "72.5"],
    ["72.5.1", "72.51"],
    ["-8kg", "8"],
    ["7.", "7."],
  ])("cleanDecimal(%s) is %s", (input, output) => {
    expect(cleanDecimal(input)).toBe(output);
  });

  it("cleanInteger keeps digits only", () => {
    expect(cleanInteger("1,2x")).toBe("12");
  });

  it.each([
    ["", null],
    [".", null],
    ["0", 0],
    ["7.", 7],
  ])("toNumber(%s) is %s", (input, output) => {
    expect(toNumber(input)).toBe(output);
  });
});

it("parseDay keeps the calendar day in every time zone", () => {
  const day = parseDay("2026-12-26T00:00:00.000Z");
  expect([day.getFullYear(), day.getMonth(), day.getDate()]).toEqual([2026, 11, 26]);
});

it("weeklySets counts this week only, Monday first", () => {
  const now = new Date(2026, 11, 26, 12); // Saturday
  const session = (startedAt: Date, count: number) =>
    ({ startedAt: startedAt.toISOString(), sets: Array(count).fill({}) }) as WorkoutSession;
  const sessions = [
    session(new Date(2026, 11, 21, 8), 3), // Monday
    session(new Date(2026, 11, 26, 9), 2), // today
    session(new Date(2026, 11, 20, 9), 9), // last Sunday
  ];
  expect(weeklySets(sessions, now)).toEqual([3, 0, 0, 0, 0, 2, 0]);
});

it("getAllExercises reads every page in order", async () => {
  const page = (id: string) => ({ body: { items: [{ id }], pages: 3 } });
  mockApi({
    "GET /exercises?limit=100&page=1&lang=en": page("a"),
    "GET /exercises?limit=100&page=2&lang=en": page("b"),
    "GET /exercises?limit=100&page=3&lang=en": page("c"),
  });
  expect((await getAllExercises("en")).map((e) => e.id)).toEqual(["a", "b", "c"]);
});

describe("exerciseFrames", () => {
  it("derives the finish frame", () => {
    expect(exerciseFrames("https://x.test/Squat/0.jpg")).toEqual({
      start: "https://x.test/Squat/0.jpg",
      finish: "https://x.test/Squat/1.jpg",
    });
  });

  it("has no finish frame for other pictures and nothing without a picture", () => {
    expect(exerciseFrames("https://x.test/a.gif")?.finish).toBeNull();
    expect(exerciseFrames(null)).toBeNull();
  });
});
