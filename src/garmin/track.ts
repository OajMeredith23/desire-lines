import { Decoder, Stream } from "@garmin/fitsdk";
import type { Position, ProfilePoint } from "@/domain/types";
import { distanceToSegment } from "@/lib/distanceToSegment";

// FIT files store angles as fractions of a half turn.
const DEGREES_PER_SEMICIRCLE = 180 / 2 ** 31;
const METRES_PER_DEGREE = 111_320;

export interface TrackPoint {
  position: Position;
  /** Metres above sea level. Null if it was not recorded. */
  height: number | null;
}

/** The recorded path in a FIT file. Empty when it was recorded without GPS. */
export function readTrack(file: Uint8Array): TrackPoint[] {
  const decoder = new Decoder(Stream.fromByteArray(file));
  if (!decoder.isFIT()) throw new Error("Not a FIT file");
  // The decoder reports damage here rather than throwing.
  const { messages, errors } = decoder.read();
  if (errors.length > 0) throw new Error("The FIT file is damaged");
  return (messages.recordMesgs ?? []).flatMap((record): TrackPoint[] => {
    const { positionLong, positionLat, enhancedAltitude, altitude } = record;
    if (positionLong == null || positionLat == null) return [];
    // Some devices write 0, 0 until they find a signal.
    if (positionLong === 0 && positionLat === 0) return [];
    return [
      {
        position: [
          positionLong * DEGREES_PER_SEMICIRCLE,
          positionLat * DEGREES_PER_SEMICIRCLE,
        ],
        height: enhancedAltitude ?? altitude ?? null,
      },
    ];
  });
}

/** Drops points that lie within `tolerance` metres of the simplified line on the map. */
export function simplify(track: Position[], tolerance: number): Position[] {
  if (track.length < 3) return track;
  // Flat coordinates in metres are accurate enough at the scale of one activity.
  const eastScale = METRES_PER_DEGREE * Math.cos((track[0][1] * Math.PI) / 180);
  const points = track.map(
    ([lng, lat]) => [lng * eastScale, lat * METRES_PER_DEGREE] as const,
  );
  return keepShape(track, tolerance, (i, first, last) =>
    distanceToSegment(points[i], points[first], points[last]),
  );
}

/**
 * Height against distance, with points dropped that are within `tolerance` metres of the
 * height the graph would show without them. Simplified apart from the path, which would lose
 * the hills on a straight road. Undefined if too little of the ride has heights.
 */
export function toProfile(
  track: readonly TrackPoint[],
  tolerance: number,
): ProfilePoint[] | undefined {
  let distance = 0;
  const points = track.flatMap(({ position, height }, i): ProfilePoint[] => {
    if (i > 0) distance += metresBetween(track[i - 1].position, position);
    return height === null ? [] : [[distance, height]];
  });
  if (points.length < 2 || points.length < track.length / 2) return undefined;
  // A device with no way to measure height can record the same one throughout.
  if (points.every(([, height]) => height === points[0][1])) return undefined;

  return keepShape(points, tolerance, (i, first, last) => {
    const [[from, start], [to, end]] = [points[first], points[last]];
    const share = (points[i][0] - from) / (to - from || 1);
    return Math.abs(points[i][1] - (start + (end - start) * share));
  }).map(([along, height]) => [Math.round(along), Math.round(height)]);
}

/**
 * Keeps the points needed for every other to be within `tolerance` of the line between them
 * (Douglas-Peucker). Uses a stack, as recordings can be too long for recursion.
 */
function keepShape<T>(
  points: T[],
  tolerance: number,
  distanceFrom: (index: number, first: number, last: number) => number,
): T[] {
  const keep = new Set([0, points.length - 1]);
  const spans = [[0, points.length - 1]];
  for (let span = spans.pop(); span; span = spans.pop()) {
    const [first, last] = span;
    let furthest = 0;
    let distance = tolerance;
    for (let i = first + 1; i < last; i++) {
      const d = distanceFrom(i, first, last);
      if (d > distance) [furthest, distance] = [i, d];
    }
    if (furthest) {
      keep.add(furthest);
      spans.push([first, furthest], [furthest, last]);
    }
  }
  return points.filter((_, index) => keep.has(index));
}

function metresBetween([lng1, lat1]: Position, [lng2, lat2]: Position): number {
  const east = (lng2 - lng1) * Math.cos((((lat1 + lat2) / 2) * Math.PI) / 180);
  return Math.hypot(east, lat2 - lat1) * METRES_PER_DEGREE;
}
