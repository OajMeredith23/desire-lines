import { SPORTS, type Activity, type Route } from "@/domain/types";
import {
  boundsOf,
  LINE_WIDTH,
  mainArea,
  routeLayers,
  STRANDS,
  toFeatures,
  toStrands,
} from "./routeLayers";

const route: Route = {
  id: "a",
  name: "A",
  sport: "run",
  activityIds: [],
  geometry: [
    [-3.2, 55.9],
    [-3.1, 55.95],
  ],
};
const token = (name: string) => name;

test("features carry the id and sport that the layers filter on", () => {
  expect(toFeatures([route]).features[0]).toMatchObject({
    properties: { id: "a", sport: "run" },
    geometry: { type: "LineString", coordinates: route.geometry },
  });
});

test("bounds cover every route, and are null when there are none", () => {
  const other: Route = { ...route, geometry: [[-3.5, 56]] };
  expect(boundsOf([route, other])).toEqual([
    [-3.5, 55.9],
    [-3.1, 56],
  ]);
  expect(boundsOf([])).toBeNull();
});

test("sports differ by pattern as well as colour", () => {
  const layers = routeLayers({
    colorBy: "sport",
    selectedIds: [],
    hoveredId: null,
    token,
  });
  const base = layers.filter((_, i) => i % STRANDS.length === 0).slice(0, SPORTS.length);
  expect(new Set(base.map((l) => l.paint?.["line-color"])).size).toBe(SPORTS.length);
  const patterns = base.map((l) => JSON.stringify(l.paint?.["line-dasharray"] ?? null));
  expect(new Set(patterns).size).toBe(SPORTS.length);
});

test("other routes fade when one is selected", () => {
  const [base, often] = routeLayers({
    colorBy: "none",
    selectedIds: ["a"],
    hoveredId: null,
    token,
  });
  expect(base.paint).toMatchObject({
    "line-color": "--route-dimmed",
    "line-opacity": 0.15,
  });
  expect(often.paint).toMatchObject({ "line-opacity": 0 });
});

test("the map starts where most activity is, not at a one-off trip", () => {
  const at = (id: string, lng: number, lat: number, times: number): Route => ({
    ...route,
    id,
    activityIds: Array.from({ length: times }, (_, i) => `${id}-${i}`),
    geometry: [
      [lng, lat],
      [lng + 0.1, lat + 0.1],
    ],
  });
  const home = [at("commute", -3.2, 55.9, 30), at("loop", -3.4, 55.8, 2)];
  const trips = [
    at("alps", 6.5, 45.9, 1),
    at("coast", 2.6, 39.6, 1),
    at("lake", 10, 46, 1),
  ];
  expect(mainArea([...trips, ...home]).map((r) => r.id)).toEqual(["commute", "loop"]);
  expect(mainArea([])).toEqual([]);
});

test("draws the path of every activity, under the id of its route", () => {
  const activity = (id: string, lng: number): Activity => ({
    id,
    source: "garmin",
    sourceUrl: "",
    name: id,
    sport: "run",
    startedAt: "2026-06-01T08:00:00",
    distance: 1,
    duration: 1,
    elevationGain: 0,
    tags: [],
    geometry: [
      [lng, 55.9],
      [lng, 55.95],
    ],
  });
  const shared = { ...route, activityIds: ["one", "two"] };
  const { features } = toStrands(
    [shared],
    [activity("one", -3.2), activity("two", -3.19), activity("filtered out", -3)],
  );
  expect(features.map((f) => [f.properties?.id, f.geometry.coordinates[0][0]])).toEqual([
    ["a", -3.2],
    ["a", -3.19],
  ]);
});

test("colour builds up without the lines getting wider", () => {
  const layers = routeLayers({
    colorBy: "sport",
    selectedIds: [],
    hoveredId: null,
    token,
  });
  const strands = layers.filter((layer) => layer.source === "activities").slice(0, -1);
  expect(new Set(strands.map((layer) => layer.paint?.["line-width"]))).toEqual(
    new Set([LINE_WIDTH]),
  );
  // How much of its full colour a layer reaches when this many lines overlap.
  const strength = (opacity: number, times: number) => 1 - (1 - opacity) ** times;
  const [seen, often] = STRANDS.map((strand) => strand.opacity);
  expect(strength(seen, 1)).toBeGreaterThanOrEqual(0.3);
  expect(strength(often, 10)).toBeLessThan(0.6);
  expect(strength(often, 60)).toBeGreaterThan(0.9);
});
