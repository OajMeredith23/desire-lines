import {
  attachDetails,
  changeDetails,
  NO_DETAILS,
  readChanges,
  withDetails,
} from "./routeDetails";
import type { Route } from "./types";

/** Rides are given newest first, as routes list them. */
const route = (...activityIds: string[]): Route => ({
  id: `route-${activityIds.at(-1)}`,
  name: `Garmin name ${activityIds[0]}`,
  geometry: [],
  activityIds,
});

test("a new name replaces the recorded one, and clearing it brings that back", () => {
  const named = withDetails(route("a"), { ...NO_DETAILS, name: "Reservoir loop" });
  expect(named.name).toBe("Reservoir loop");
  expect(withDetails(named, NO_DETAILS).name).toBe("Garmin name a");
});

test("changes one detail and leaves the rest", () => {
  const routes = [route("b", "a"), route("c")];
  let saved = changeDetails(routes, [], routes[0], { favourite: true });
  saved = changeDetails(routes, saved, routes[0], { note: "Café at halfway" });
  expect(saved).toEqual([
    { ...NO_DETAILS, rideIds: ["a", "b"], favourite: true, note: "Café at halfway" },
  ]);
  const [first, second] = attachDetails(routes, saved);
  expect(first.details).toMatchObject({ favourite: true, note: "Café at halfway" });
  expect(second.details).toEqual(NO_DETAILS);
});

test("undoing everything leaves nothing behind", () => {
  const routes = [route("a")];
  const saved = changeDetails(routes, [], routes[0], { hidden: true });
  expect(changeDetails(routes, saved, routes[0], { hidden: false })).toEqual([]);
});

test("details follow a route whose id changes", () => {
  const before = [route("b", "a")];
  const saved = changeDetails(before, [], before[0], { name: "Mine" });
  // An older ride is imported, then the ride that gave the route its id is deleted.
  expect(attachDetails([route("b", "a", "older")], saved)[0].name).toBe("Mine");
  expect(attachDetails([route("c", "b")], saved)[0].name).toBe("Mine");
});

test("routes that become one keep both notes and stay a favourite", () => {
  const apart = [route("a"), route("b")];
  let saved = changeDetails(apart, [], apart[0], { note: "Muddy", hidden: true });
  saved = changeDetails(apart, saved, apart[1], { note: "Great view", favourite: true });
  const together = route("b", "a");
  const [merged] = attachDetails([together], saved);
  expect(merged.details).toEqual({
    ...NO_DETAILS,
    favourite: true,
    note: "Muddy\nGreat view",
  });
  expect(changeDetails([together], saved, together, { name: "Both" })).toHaveLength(1);
});

test("a route that splits keeps its details on the part with the oldest ride", () => {
  const before = [route("b", "a")];
  const saved = changeDetails(before, [], before[0], { favourite: true });
  const [older, newer] = attachDetails([route("a"), route("b")], saved);
  expect(older.details?.favourite).toBe(true);
  expect(newer.details?.favourite).toBe(false);
});

test("a surface is kept when its route joins another, and is unmarked until chosen", () => {
  const apart = [route("a"), route("b")];
  const saved = changeDetails(apart, [], apart[0], { surface: "gravel" });
  const [a, b] = attachDetails(apart, saved);
  expect([a.details?.surface, b.details?.surface]).toEqual(["gravel", null]);
  const both = changeDetails(apart, saved, apart[1], { favourite: true });
  const [together] = attachDetails([route("b", "a")], both);
  expect(together.details).toMatchObject({ surface: "gravel", favourite: true });
  expect(changeDetails(apart, saved, apart[0], { surface: null })).toEqual([]);
});

test("a route stays reviewed when a new ride or another route joins it", () => {
  const apart = [route("a"), route("b")];
  const saved = changeDetails(apart, [], apart[1], { reviewed: true });
  const [together] = attachDetails([route("new", "b", "a")], saved);
  expect(together.details?.reviewed).toBe(true);
  expect(changeDetails(apart, saved, apart[1], { reviewed: false })).toEqual([]);
});

test("keeps details whose rides are missing, in case they come back", () => {
  const gone = { ...NO_DETAILS, rideIds: ["gone"], note: "Keep me" };
  const routes = [route("a")];
  expect(changeDetails(routes, [gone], routes[0], { favourite: true })).toContain(gone);
});

test("accepts only known details of the right type and length", () => {
  expect(readChanges({ name: "Mine", rideIds: ["x"] })).toEqual({ name: "Mine" });
  expect(readChanges({ surface: "gravel" })).toEqual({ surface: "gravel" });
  expect(readChanges({ surface: null })).toEqual({ surface: null });
  for (const bad of [
    null,
    "text",
    { favourite: "yes" },
    { surface: "mud" },
    { name: "x".repeat(81) },
  ]) {
    expect(readChanges(bad)).toBeNull();
  }
});
