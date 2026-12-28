import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { matchesThrough, passesThrough } from "./passesThrough";
import type { Position } from "./types";

// Runs north for about 1.1 km, recorded only at its ends.
const path: Position[] = [
  [-3.2, 55.9],
  [-3.2, 55.91],
];
// At this latitude 0.001 degrees of longitude is about 62 m.
const beside: Position = [-3.199, 55.905];

test("counts a path that passes between its recorded points", () => {
  expect(passesThrough(path, { centre: beside, radius: 70 })).toBe(true);
  expect(passesThrough(path, { centre: beside, radius: 55 })).toBe(false);
});

test("does not extend the path beyond its ends", () => {
  expect(passesThrough(path, { centre: [-3.2, 55.912], radius: 100 })).toBe(false);
});

test("an empty path passes through nothing", () => {
  expect(passesThrough([], { centre: beside, radius: 70 })).toBe(false);
});

test("judges each activity by its own path, not by the line of its route", () => {
  const [first] = fixtureActivities;
  const direct = { ...first, id: "direct", geometry: path };
  const detour = {
    ...first,
    id: "detour",
    geometry: [path[0], [-3.19, 55.905], path[1]] as Position[],
  };
  const route = {
    ...fixtureRoutes[0],
    geometry: path,
    activityIds: ["direct", "detour"],
  };
  const matches = [{ route, activities: [direct, detour] }];
  const idsAt = (centre: Position) =>
    matchesThrough({ centre, radius: 25 }, matches, [direct, detour]).flatMap((match) =>
      match.activities.map((activity) => activity.id),
    );
  expect(idsAt([-3.2, 55.905])).toEqual(["direct"]);
  expect(idsAt([-3.19, 55.905])).toEqual(["detour"]);
  expect(idsAt(path[0])).toEqual(["direct", "detour"]);
  expect(idsAt([-3.3, 55.905])).toEqual([]);
});
