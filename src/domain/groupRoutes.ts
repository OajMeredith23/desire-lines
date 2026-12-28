import type { Activity, Position, Route } from "./types";

/**
 * How much of each path must lie on the other, from 0 to 1. Lower values merge
 * more rides into each route; higher values keep more of them apart.
 */
const SAME_ROUTE = 0.85;

/**
 * Size of the squares used to compare paths. These are Web Mercator units, which
 * shrink away from the equator: 75 is about 45 m on the ground in Britain.
 */
const SQUARE = 75;

const EARTH_RADIUS = 6_378_137;

interface Footprint {
  /** Squares the path passes through. */
  squares: Set<string>;
  /** Those squares and the ones around them, to allow for GPS error. */
  nearby: Set<string>;
}

/**
 * Groups activities that draw much the same line on the map. Direction and
 * number of laps are ignored. The result is ordered by most recent activity.
 */
export function groupRoutes(activities: readonly Activity[]): Route[] {
  const groups: { footprint: Footprint; members: Activity[] }[] = [];

  // Oldest first, so the first ride defines the route and later ones never move it.
  for (const activity of activities.toSorted(byStart)) {
    const footprint = footprintOf(activity.geometry);
    let best: (typeof groups)[number] | undefined;
    let bestScore = SAME_ROUTE;
    for (const group of groups) {
      if (group.members[0].sport !== activity.sport) continue;
      const score = similarity(footprint, group.footprint, bestScore);
      if (score >= bestScore) [best, bestScore] = [group, score];
    }
    if (best) best.members.push(activity);
    else groups.push({ footprint, members: [activity] });
  }

  return groups
    .map(({ members }) => ({ first: members[0], newestFirst: members.toReversed() }))
    .sort((a, b) => byStart(b.newestFirst[0], a.newestFirst[0]))
    .map(({ first, newestFirst }) => ({
      id: `route-${first.id}`,
      name: newestFirst[0].name,
      sport: first.sport,
      geometry: first.geometry,
      activityIds: newestFirst.map((activity) => activity.id),
    }));
}

function byStart(a: Activity, b: Activity): number {
  return a.startedAt.localeCompare(b.startedAt) || a.id.localeCompare(b.id);
}

/** The smaller of the two overlaps, or 0 as soon as it cannot reach `needed`. */
function similarity(a: Footprint, b: Footprint, needed: number): number {
  const forward = overlap(a.squares, b.nearby, needed);
  return forward && Math.min(forward, overlap(b.squares, a.nearby, needed));
}

function overlap(squares: Set<string>, nearby: Set<string>, needed: number): number {
  let missesLeft = squares.size * (1 - needed);
  let hits = 0;
  for (const square of squares) {
    if (nearby.has(square)) hits++;
    else if (--missesLeft < 0) return 0;
  }
  return hits / squares.size;
}

function footprintOf(path: Position[]): Footprint {
  const squares = new Set<string>();
  const nearby = new Set<string>();
  const points = path.map(toSquares);
  points.forEach(([x, y], i) => {
    const [nextX, nextY] = points[i + 1] ?? [x, y];
    // Two steps per square, so that long straight lines leave no gaps.
    const steps = Math.ceil(2 * Math.max(Math.abs(nextX - x), Math.abs(nextY - y))) || 1;
    for (let step = 0; step < steps; step++) {
      const column = Math.floor(x + ((nextX - x) * step) / steps);
      const row = Math.floor(y + ((nextY - y) * step) / steps);
      const square = `${column},${row}`;
      if (squares.has(square)) continue;
      squares.add(square);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) nearby.add(`${column + dx},${row + dy}`);
      }
    }
  });
  return { squares, nearby };
}

/** Position in Web Mercator, counted in squares. */
function toSquares([lng, lat]: Position): [x: number, y: number] {
  const radians = Math.PI / 180;
  const x = EARTH_RADIUS * lng * radians;
  const y = EARTH_RADIUS * Math.log(Math.tan(Math.PI / 4 + (lat * radians) / 2));
  return [x / SQUARE, y / SQUARE];
}
