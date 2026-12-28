/** @jest-environment node */
import { fitFile } from "./testFiles";
import { readTrack, simplify, toProfile, type TrackPoint } from "./track";

test("reads positions in degrees and skips moments without GPS", () => {
  const track = readTrack(fitFile([null, [-3.2, 55.9], [0, 0], null, [-3.1, 55.95]]));
  expect(track).toHaveLength(2);
  expect(track[0].position[0]).toBeCloseTo(-3.2, 5);
  expect(track[0].position[1]).toBeCloseTo(55.9, 5);
  expect(track[1].position[0]).toBeCloseTo(-3.1, 5);
});

test("reads heights where they were recorded", () => {
  const track = readTrack(
    fitFile([
      [-3.2, 55.9, 120.4],
      [-3.1, 55.95],
    ]),
  );
  expect(track[0].height).toBeCloseTo(120.4, 0);
  expect(track[1].height).toBeNull();
});

describe("elevation profile", () => {
  /** A straight road north, a point about every 111 metres. */
  const road = (heights: (number | null)[]): TrackPoint[] =>
    heights.map((height, i) => ({ position: [-3.2, 55.9 + i * 0.001], height }));

  test("keeps a hill on a straight road, and drops what makes no difference", () => {
    const hill = road([50, 60, 70, 81, 90, 100, 80, 60, 41, 20]);
    expect(toProfile(hill, 3)).toEqual([
      [0, 50],
      [557, 100],
      [1002, 20],
    ]);
  });

  test("copes with short gaps", () => {
    const profile = toProfile(road([null, 50, 60, null, 80, 20]), 3)!;
    expect(profile[0]).toEqual([111, 50]);
    expect(profile.at(-1)).toEqual([557, 20]);
  });

  test.each([
    ["nothing was recorded", [null, null, null]],
    ["most of it is missing", [50, 80, null, null, null]],
    ["the height never changes", [0, 0, 0, 0]],
    ["there is no track", []],
  ])("is left out when %s", (_, heights) => {
    expect(toProfile(road(heights), 3)).toBeUndefined();
  });
});

test("an activity without GPS has an empty track", () => {
  expect(readTrack(fitFile([null, null]))).toEqual([]);
});

test("rejects a file that is not FIT", () => {
  expect(() => readTrack(new Uint8Array([1, 2, 3]))).toThrow("Not a FIT file");
});

test("rejects a file that was cut short", () => {
  const file = fitFile([
    [-3.2, 55.9],
    [-3.1, 55.95],
  ]);
  expect(() => readTrack(file.subarray(0, file.length - 10))).toThrow("damaged");
});

test("simplifying drops points on a straight line but keeps corners", () => {
  const corner: [number, number][] = [
    [-3.2, 55.9],
    [-3.19, 55.9],
    [-3.18, 55.9],
    [-3.18, 55.91],
    [-3.18, 55.92],
  ];
  expect(simplify(corner, 5)).toEqual([corner[0], corner[2], corner[4]]);
});

test("simplifying keeps loops and copes with long recordings", () => {
  const loop = Array.from({ length: 50_000 }, (_, i): [number, number] => {
    const angle = (i / 49_999) * 2 * Math.PI;
    return [-3.2 + 0.05 * Math.cos(angle), 55.9 + 0.03 * Math.sin(angle)];
  });
  const result = simplify(loop, 5);
  expect(result.length).toBeGreaterThan(30);
  expect(result.length).toBeLessThan(500);
  expect(result[0]).toEqual(loop[0]);
  expect(result.at(-1)).toEqual(loop.at(-1));
});
