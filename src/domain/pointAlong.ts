import type { Position } from "./types";

const METRES_PER_DEGREE = 111_320;

/** Accurate enough between points a few kilometres apart. */
export function metresBetween([lng1, lat1]: Position, [lng2, lat2]: Position): number {
  const east = (lng2 - lng1) * Math.cos((((lat1 + lat2) / 2) * Math.PI) / 180);
  return Math.hypot(east, lat2 - lat1) * METRES_PER_DEGREE;
}

/** The place a share of the way along a path, from 0 at its start to 1 at its end. */
export function pointAlong(path: readonly Position[], share: number): Position {
  const lengths = path.slice(1).map((position, i) => metresBetween(path[i], position));
  let left = lengths.reduce((sum, length) => sum + length, 0) * share;
  for (const [i, length] of lengths.entries()) {
    if (left <= length && length > 0) {
      const [[lng1, lat1], [lng2, lat2]] = [path[i], path[i + 1]];
      const part = Math.max(0, left) / length;
      return [lng1 + (lng2 - lng1) * part, lat1 + (lat2 - lat1) * part];
    }
    left -= length;
  }
  return path[path.length - 1];
}
