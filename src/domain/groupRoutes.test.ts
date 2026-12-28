import { groupRoutes } from "./groupRoutes";
import type { Activity, Position, Sport } from "./types";

// At this latitude, 0.001 degrees is about 111 m north or 62 m east.
const START: Position = [-3.2, 55.9];

/** A path from corner points given in metres east and north of the start. */
function path(...corners: [east: number, north: number][]): Position[] {
  return corners.map(([east, north]) => [
    START[0] + east / 62_400,
    START[1] + north / 111_320,
  ]);
}

/** The same path as a GPS would record it again: more points, each slightly off. */
function recordedAgain(track: Position[], error = 12): Position[] {
  return track.flatMap(([lng, lat], i) => {
    const next = track[i + 1];
    if (!next) return [[lng, lat] as Position];
    return Array.from({ length: 10 }, (_, step): Position => {
      const t = step / 10;
      const wobble = Math.sin(i * 7 + step * 3) * error;
      return [
        lng + (next[0] - lng) * t + wobble / 62_400,
        lat + (next[1] - lat) * t - wobble / 111_320,
      ];
    });
  });
}

let nextDay = 1;
beforeEach(() => (nextDay = 1));

/** Each activity is a day later than the one before. */
function activity(id: string, geometry: Position[], sport: Sport = "ride"): Activity {
  return {
    id,
    source: "garmin",
    sourceUrl: "",
    name: `Name of ${id}`,
    sport,
    startedAt: `2026-05-${String(nextDay++).padStart(2, "0")}T08:00:00`,
    distance: 0,
    duration: 0,
    elevationGain: 0,
    tags: [],
    geometry,
  };
}

const groups = (...activities: Activity[]) =>
  groupRoutes(activities).map((route) => route.activityIds.join("+"));

const loop = path([0, 0], [3000, 0], [3000, 2000], [0, 2000], [0, 0]);

test("repeats of the same path become one route, newest first", () => {
  expect(groups(activity("a", loop), activity("b", recordedAgain(loop)))).toEqual([
    "b+a",
  ]);
});

test("direction and number of laps do not matter, as the line is the same", () => {
  expect(
    groups(
      activity("once", loop),
      activity("reversed", loop.toReversed()),
      activity("three laps", [...loop, ...loop, ...loop]),
    ),
  ).toEqual(["three laps+reversed+once"]);
});

test("a small detour is the same route, a large one is not", () => {
  const straight = path([0, 0], [10_000, 0]);
  const small = path([0, 0], [4000, 0], [4000, 300], [4500, 300], [4500, 0], [10_000, 0]);
  const large = path(
    [0, 0],
    [3000, 0],
    [3000, 2500],
    [7000, 2500],
    [7000, 0],
    [10_000, 0],
  );
  expect(
    groups(activity("a", straight), activity("small", small), activity("large", large)),
  ).toEqual(["large", "small+a"]);
});

test("a ride along part of a longer one is a separate route", () => {
  const short = path([0, 0], [5000, 0]);
  const long = path([0, 0], [10_000, 0]);
  expect(groups(activity("short", short), activity("long", long))).toHaveLength(2);
  expect(groups(activity("long", long), activity("short", short))).toHaveLength(2);
});

test("a parallel road is a separate route", () => {
  const road = path([0, 0], [5000, 0]);
  const parallel = path([0, 300], [5000, 300]);
  expect(groups(activity("a", road), activity("b", parallel))).toHaveLength(2);
});

test("different sports are kept apart", () => {
  expect(groups(activity("a", loop, "ride"), activity("b", loop, "walk"))).toHaveLength(
    2,
  );
});

test("a route keeps its id when repeated, and takes the newest name", () => {
  const first = activity("first", loop);
  const second = activity("second", recordedAgain(loop));
  const [before] = groupRoutes([first]);
  const [after] = groupRoutes([second, first]);
  expect(before.id).toBe("route-first");
  expect(after).toEqual({
    id: "route-first",
    name: "Name of second",
    sport: "ride",
    geometry: loop,
    activityIds: ["second", "first"],
  });
});

test("the order activities arrive in does not matter", () => {
  const all = [
    activity("a", loop),
    activity("b", path([0, 0], [5000, 0])),
    activity("c", recordedAgain(loop)),
  ];
  expect(groupRoutes(all.toReversed())).toEqual(groupRoutes(all));
});
