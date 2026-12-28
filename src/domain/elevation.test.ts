import { describeProfile, findClimbs, heightAt } from "./elevation";
import type { ProfilePoint } from "./types";

/** Heights a kilometre apart. */
const profile = (...heights: number[]): ProfilePoint[] =>
  heights.map((height, km) => [km * 1000, height]);

test("one big hill and constant ups and downs read differently", () => {
  expect(describeProfile(profile(40, 40, 130, 220, 100, 40))).toBe(
    "One main climb of 180 m, from 1.0 km to 3.0 km.",
  );
  expect(describeProfile(profile(40, 80, 40, 90, 40, 80, 40))).toBe(
    "3 main climbs. The biggest is 50 m, from 2.0 km to 3.0 km.",
  );
});

test("a small dip does not split a climb, and small rises are not climbs", () => {
  expect(findClimbs(profile(0, 100, 92, 200, 0, 8, 0))).toEqual([
    { from: 0, to: 3000, gain: 200 },
  ]);
});

test("counts a climb that the route ends on", () => {
  expect(findClimbs(profile(50, 20, 80))).toEqual([{ from: 1000, to: 2000, gain: 60 }]);
});

test("says when nothing stands out, on flat routes and ones that only go down", () => {
  for (const heights of [
    [30, 43, 30, 43],
    [300, 200, 100],
  ]) {
    expect(describeProfile(profile(...heights))).toBe("No climbs that stand out.");
  }
  expect(findClimbs([])).toEqual([]);
});

test("gives the height between known points", () => {
  const hill = profile(100, 200, 100);
  expect(heightAt(hill, 0)).toBe(100);
  expect(heightAt(hill, 500)).toBe(150);
  expect(heightAt(hill, 2000)).toBe(100);
  expect(heightAt(hill, 9999)).toBe(100);
});
