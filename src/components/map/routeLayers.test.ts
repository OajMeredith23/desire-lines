import { SPORTS, type Route } from "@/domain/types";
import { boundsOf, routeLayers, toFeatures } from "./routeLayers";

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
    selectedId: null,
    hoveredId: null,
    token,
  });
  const base = layers.slice(0, SPORTS.length);
  expect(new Set(base.map((l) => l.paint?.["line-color"])).size).toBe(SPORTS.length);
  const patterns = base.map((l) => JSON.stringify(l.paint?.["line-dasharray"] ?? null));
  expect(new Set(patterns).size).toBe(SPORTS.length);
});

test("other routes fade when one is selected", () => {
  const [base] = routeLayers({
    colorBy: "none",
    selectedId: "a",
    hoveredId: null,
    token,
  });
  expect(base.paint).toMatchObject({
    "line-color": "--route-dimmed",
    "line-opacity": 0.4,
  });
});
