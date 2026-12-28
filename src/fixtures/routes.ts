import type { Activity, Position, ProfilePoint, Route, Tag } from "@/domain/types";

/*
 * Invented data for Storybook, tests and the demo page. The paths are drawn by
 * hand around Edinburgh and follow no real recording. Never paste real GPS
 * traces here: they can reveal where someone lives.
 */

/** Smooths hand-placed points into a curve (Catmull-Rom). */
function curve(points: Position[], stepsPerSegment = 12): Position[] {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  const result: Position[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let step = 0; step < stepsPerSegment; step++) {
      const t = step / stepsPerSegment;
      const axis = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t ** 2 +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      result.push([axis(0), axis(1)]);
    }
  }
  return [...result, points[points.length - 1]];
}

function lengthInMetres(path: Position[]): number {
  const radians = Math.PI / 180;
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const [lng1, lat1] = path[i - 1];
    const [lng2, lat2] = path[i];
    const x = (lng2 - lng1) * radians * Math.cos(((lat1 + lat2) / 2) * radians);
    const y = (lat2 - lat1) * radians;
    total += Math.hypot(x, y) * 6_371_000;
  }
  return total;
}

/** Invented hills that climb about as much in total as the sketch says. */
function hills(length: number, climbing: number): ProfilePoint[] | undefined {
  // As if recorded without height.
  if (climbing === 0) return undefined;
  const count = 1 + (climbing % 4);
  const steps = 60;
  return Array.from({ length: steps + 1 }, (_, i): ProfilePoint => {
    const along = i / steps;
    const hill = Math.sin(along * count * Math.PI) ** 2;
    return [Math.round(along * length), Math.round(30 + (climbing / count) * hill)];
  });
}

interface Outing {
  startedAt: string;
  name?: string;
  tags?: Tag[];
}

interface Sketch {
  id: string;
  name: string;
  metresPerSecond: number;
  climbing: number;
  points: Position[];
  outings: Outing[];
}

const sketches: Sketch[] = [
  {
    id: "canal-commute",
    name: "Canal to work",
    metresPerSecond: 5.6,
    climbing: 38,
    points: [
      [-3.291, 55.921],
      [-3.268, 55.926],
      [-3.243, 55.93],
      [-3.222, 55.937],
      [-3.208, 55.943],
      [-3.19, 55.947],
    ],
    outings: [
      { startedAt: "2026-06-08T08:05:00", name: "Morning commute", tags: ["commute"] },
      { startedAt: "2026-06-03T08:11:00", name: "Morning commute", tags: ["commute"] },
      { startedAt: "2026-05-27T08:02:00", name: "Commute, headwind", tags: ["commute"] },
      { startedAt: "2026-03-17T08:09:00", name: "Morning commute", tags: ["commute"] },
      { startedAt: "2025-11-04T08:14:00", name: "Frosty commute", tags: ["commute"] },
      { startedAt: "2025-09-22T08:06:00", name: "Morning commute", tags: ["commute"] },
    ],
  },
  {
    id: "coast-century",
    name: "East Lothian coast",
    metresPerSecond: 7.4,
    climbing: 640,
    points: [
      [-3.15, 55.955],
      [-3.05, 55.945],
      [-2.95, 55.965],
      [-2.86, 56.01],
      [-2.76, 56.055],
      [-2.64, 56.04],
      [-2.55, 55.99],
      [-2.68, 55.955],
      [-2.82, 55.935],
      [-2.98, 55.915],
      [-3.1, 55.93],
      [-3.15, 55.955],
    ],
    outings: [
      {
        startedAt: "2026-05-17T07:30:00",
        name: "Coast loop with friends",
        tags: ["long"],
      },
      {
        startedAt: "2025-08-10T07:45:00",
        name: "North Berwick and back",
        tags: ["long"],
      },
    ],
  },
  {
    id: "pentland-ride",
    name: "Pentlands loop",
    metresPerSecond: 6.5,
    climbing: 520,
    points: [
      [-3.21, 55.91],
      [-3.27, 55.88],
      [-3.35, 55.85],
      [-3.42, 55.81],
      [-3.36, 55.78],
      [-3.27, 55.8],
      [-3.21, 55.84],
      [-3.19, 55.88],
      [-3.21, 55.91],
    ],
    outings: [
      { startedAt: "2026-04-26T09:00:00", name: "Hill repeats", tags: ["workout"] },
      { startedAt: "2026-02-15T10:20:00", name: "Windy Pentlands" },
      { startedAt: "2025-07-06T08:40:00", name: "Pentlands road race", tags: ["race"] },
    ],
  },
  {
    id: "seat-loop",
    name: "Arthur's Seat circuit",
    metresPerSecond: 6.1,
    climbing: 112,
    points: [
      [-3.172, 55.951],
      [-3.158, 55.953],
      [-3.148, 55.947],
      [-3.151, 55.939],
      [-3.163, 55.938],
      [-3.174, 55.943],
      [-3.172, 55.951],
    ],
    outings: [
      { startedAt: "2026-06-06T07:15:00", name: "Easy lap" },
      { startedAt: "2026-05-30T07:20:00", name: "Tempo laps", tags: ["workout"] },
      { startedAt: "2026-01-11T09:10:00", name: "New year spin" },
      { startedAt: "2025-10-19T08:30:00", name: "Sunday lap" },
    ],
  },
  {
    id: "waterfront",
    name: "Waterfront loop",
    metresPerSecond: 6.9,
    climbing: 24,
    points: [
      [-3.17, 55.976],
      [-3.2, 55.981],
      [-3.23, 55.982],
      [-3.26, 55.98],
      [-3.285, 55.978],
      [-3.26, 55.974],
      [-3.225, 55.973],
      [-3.19, 55.972],
      [-3.17, 55.976],
    ],
    outings: [
      { startedAt: "2026-04-12T10:00:00", name: "Waterfront race", tags: ["race"] },
      { startedAt: "2026-04-05T09:30:00", name: "Race recce" },
    ],
  },
  {
    id: "water-of-leith",
    name: "Water of Leith",
    metresPerSecond: 5.2,
    climbing: 165,
    points: [
      [-3.17, 55.973],
      [-3.195, 55.963],
      [-3.215, 55.953],
      [-3.235, 55.942],
      [-3.255, 55.925],
      [-3.285, 55.91],
      [-3.32, 55.9],
      [-3.35, 55.888],
    ],
    outings: [
      { startedAt: "2026-03-22T08:00:00", name: "Longest one yet", tags: ["long"] },
      { startedAt: "2025-12-14T09:05:00", name: "Long and muddy", tags: ["long"] },
    ],
  },
  {
    id: "hermitage",
    name: "Hermitage and Blackford Hill",
    metresPerSecond: 4.2,
    climbing: 96,
    points: [
      [-3.202, 55.92],
      [-3.193, 55.918],
      [-3.184, 55.922],
      [-3.189, 55.927],
      [-3.199, 55.926],
      [-3.202, 55.92],
    ],
    outings: [
      { startedAt: "2026-05-24T15:10:00", name: "Sunday potter" },
      { startedAt: "2025-12-26T11:30:00", name: "Boxing Day ride" },
    ],
  },
  {
    id: "ridge",
    name: "Pentland ridge",
    metresPerSecond: 3.6,
    climbing: 780,
    points: [
      [-3.215, 55.868],
      [-3.245, 55.858],
      [-3.27, 55.846],
      [-3.3, 55.838],
      [-3.325, 55.82],
      [-3.3, 55.828],
      [-3.265, 55.838],
      [-3.235, 55.85],
      [-3.215, 55.868],
    ],
    outings: [
      {
        startedAt: "2026-05-09T09:45:00",
        name: "Whole ridge, clear day",
        tags: ["long"],
      },
      { startedAt: "2025-06-21T10:00:00", name: "Midsummer ridge" },
    ],
  },
  {
    id: "cramond",
    name: "Cramond spin",
    metresPerSecond: 5.4,
    climbing: 0,
    points: [
      [-3.297, 55.977],
      [-3.306, 55.972],
      [-3.318, 55.968],
      [-3.312, 55.962],
      [-3.299, 55.966],
      [-3.297, 55.977],
    ],
    outings: [{ startedAt: "2026-06-01T17:40:00", name: "Evening spin" }],
  },
];

export const fixtureActivities: Activity[] = [];

export const fixtureRoutes: Route[] = sketches.map((sketch) => {
  const geometry = curve(sketch.points);
  const length = lengthInMetres(geometry);
  const activityIds = sketch.outings.map((outing, index) => {
    // Small, repeatable differences, as real recordings of one route would have.
    const distance = Math.round(length * (1 + index * 0.004));
    const activity: Activity = {
      id: `${sketch.id}-${index + 1}`,
      source: "strava",
      sourceUrl: `https://www.strava.com/activities/${sketch.id}-${index + 1}`,
      name: outing.name ?? sketch.name,
      startedAt: outing.startedAt,
      distance,
      duration: Math.round(distance / (sketch.metresPerSecond * (1 - index * 0.015))),
      elevationGain: sketch.climbing + index,
      tags: outing.tags ?? [],
      geometry,
    };
    fixtureActivities.push(activity);
    return activity.id;
  });
  return {
    id: sketch.id,
    name: sketch.name,
    geometry,
    profile: hills(length, sketch.climbing),
    activityIds,
  };
});
