import type { Position } from "./types";

/**
 * Size of the squares used to compare paths. These are Web Mercator units, which
 * shrink away from the equator: 75 is about 45 m on the ground in Britain.
 */
const SQUARE = 75;

const EARTH_RADIUS = 6_378_137;

export interface Footprint {
  /** Squares the path passes through. */
  squares: Set<number>;
  /** Those squares and the ones around them, to allow for GPS error. */
  nearby: Set<number>;
}

/**
 * How much of each path lies on the other, from 0 to 1, whichever is smaller. Returns 0
 * as soon as it cannot reach `needed`.
 */
export function similarity(a: Footprint, b: Footprint, needed: number): number {
  const forward = overlap(a.squares, b.nearby, needed);
  return forward && Math.min(forward, overlap(b.squares, a.nearby, needed));
}

function overlap(squares: Set<number>, nearby: Set<number>, needed: number): number {
  let missesLeft = squares.size * (1 - needed);
  let hits = 0;
  for (const square of squares) {
    if (nearby.has(square)) hits++;
    else if (--missesLeft < 0) return 0;
  }
  return hits / squares.size;
}

/** The ground a path covers, for comparing it with others. */
export function footprintOf(path: Position[]): Footprint {
  const squares = new Set<number>();
  const nearby = new Set<number>();
  const points = path.map(toSquares);
  points.forEach(([x, y], i) => {
    const [nextX, nextY] = points[i + 1] ?? [x, y];
    // Two steps per square, so that long straight lines leave no gaps.
    const steps = Math.ceil(2 * Math.max(Math.abs(nextX - x), Math.abs(nextY - y))) || 1;
    for (let step = 0; step < steps; step++) {
      const column = Math.floor(x + ((nextX - x) * step) / steps);
      const row = Math.floor(y + ((nextY - y) * step) / steps);
      const square = keyOf(column, row);
      if (squares.has(square)) continue;
      squares.add(square);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) nearby.add(keyOf(column + dx, row + dy));
      }
    }
  });
  return { squares, nearby };
}

/** One number for each square, as numbers are much faster to look up than text. */
function keyOf(column: number, row: number): number {
  return column * 2 ** 21 + row;
}

/** Position in Web Mercator, counted in squares. */
function toSquares([lng, lat]: Position): [x: number, y: number] {
  const radians = Math.PI / 180;
  const x = EARTH_RADIUS * lng * radians;
  const y = EARTH_RADIUS * Math.log(Math.tan(Math.PI / 4 + (lat * radians) / 2));
  return [x / SQUARE, y / SQUARE];
}
