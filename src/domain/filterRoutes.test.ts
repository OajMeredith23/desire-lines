import { filterRoutes, hasActiveFilters, NO_FILTERS } from "./filterRoutes";
import type { Activity, Route } from "./types";

function activity(id: string, overrides: Partial<Activity> = {}): Activity {
  return {
    id,
    source: "strava",
    sourceUrl: `https://www.strava.com/activities/${id}`,
    name: id,
    sport: "ride",
    startedAt: "2026-05-02T08:00:00",
    distance: 10_000,
    duration: 1800,
    elevationGain: 50,
    tags: [],
    geometry: [],
    ...overrides,
  };
}

const route = (id: string, ...activityIds: string[]): Route => ({
  id,
  name: id,
  sport: "ride",
  geometry: [],
  activityIds,
});

const activities = [
  activity("old", { startedAt: "2025-01-10T23:59:00", tags: ["commute"] }),
  activity("new", { startedAt: "2026-05-02T00:00:00", distance: 42_000, tags: ["race"] }),
  activity("plain", { distance: 5_000 }),
];
const routes = [route("shared", "old", "new"), route("short", "plain")];

const ids = (filters: Partial<typeof NO_FILTERS>) =>
  filterRoutes(routes, activities, { ...NO_FILTERS, ...filters }).map(
    (match) => `${match.route.id}:${match.activities.map((a) => a.id).join("+")}`,
  );

test("without filters, returns every route with its activities, newest first", () => {
  expect(ids({})).toEqual(["shared:new+old", "short:plain"]);
});

test("keeps a route when any activity matches, with only the matching activities", () => {
  expect(ids({ days: { from: "2026-01-01" } })).toEqual(["shared:new", "short:plain"]);
});

test("includes both ends of the day range", () => {
  expect(ids({ days: { from: "2025-01-10", to: "2025-01-10" } })).toEqual(["shared:old"]);
});

test("includes both ends of the distance range", () => {
  expect(ids({ distance: [5_000, 10_000] })).toEqual(["shared:old", "short:plain"]);
});

test("matches any of the chosen tags", () => {
  expect(ids({ tags: ["commute", "race"] })).toEqual(["shared:new+old"]);
});

test("requires one activity to satisfy every filter at once", () => {
  expect(ids({ days: { from: "2026-01-01" }, tags: ["commute"] })).toEqual([]);
});

test("ignores activity ids that are not loaded", () => {
  expect(filterRoutes([route("ghost", "missing")], activities, NO_FILTERS)).toEqual([]);
});

test("knows when a filter is active", () => {
  expect(hasActiveFilters(NO_FILTERS)).toBe(false);
  expect(hasActiveFilters({ ...NO_FILTERS, days: { to: "2026-01-01" } })).toBe(true);
  expect(hasActiveFilters({ ...NO_FILTERS, distance: [0, 1] })).toBe(true);
  expect(hasActiveFilters({ ...NO_FILTERS, tags: ["race"] })).toBe(true);
});
