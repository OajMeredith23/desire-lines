import { pointAlong } from "./pointAlong";
import type { Position } from "./types";

// Due north, so that lengths are in proportion to degrees. The parts are 1 and 3 long.
const path: Position[] = [
  [-3.2, 55.9],
  [-3.2, 55.91],
  [-3.2, 55.91],
  [-3.2, 55.94],
];

test.each([
  [0, 55.9],
  [0.25, 55.91],
  [0.5, 55.92],
  [1, 55.94],
])("measures by distance, not by number of points: %s", (share, lat) => {
  const point = pointAlong(path, share);
  expect(point[0]).toBeCloseTo(-3.2, 6);
  expect(point[1]).toBeCloseTo(lat, 6);
});

test("copes with a path that goes nowhere", () => {
  expect(pointAlong([path[0], path[0]], 0.5)).toEqual(path[0]);
});
