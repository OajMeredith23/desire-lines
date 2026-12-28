import { Decoder, Stream } from "@garmin/fitsdk";
import type { Position } from "@/domain/types";

// FIT files store angles as fractions of a half turn.
const DEGREES_PER_SEMICIRCLE = 180 / 2 ** 31;
const METRES_PER_DEGREE = 111_320;

/** The recorded path in a FIT file. Empty when it was recorded without GPS. */
export function readTrack(file: Uint8Array): Position[] {
  const decoder = new Decoder(Stream.fromByteArray(file));
  if (!decoder.isFIT()) throw new Error("Not a FIT file");
  // The decoder reports damage here rather than throwing.
  const { messages, errors } = decoder.read();
  if (errors.length > 0) throw new Error("The FIT file is damaged");
  return (messages.recordMesgs ?? []).flatMap(
    ({ positionLong, positionLat }): Position[] => {
      if (positionLong == null || positionLat == null) return [];
      // Some devices write 0, 0 until they find a signal.
      if (positionLong === 0 && positionLat === 0) return [];
      return [
        [positionLong * DEGREES_PER_SEMICIRCLE, positionLat * DEGREES_PER_SEMICIRCLE],
      ];
    },
  );
}

/**
 * Drops points that lie within `tolerance` metres of the simplified line
 * (Douglas-Peucker). Uses a stack, as recordings can be too long for recursion.
 */
export function simplify(track: Position[], tolerance: number): Position[] {
  if (track.length < 3) return track;

  // Flat coordinates in metres are accurate enough at the scale of one activity.
  const eastScale = METRES_PER_DEGREE * Math.cos((track[0][1] * Math.PI) / 180);
  const points = track.map(([lng, lat]) => [lng * eastScale, lat * METRES_PER_DEGREE]);

  const keep = new Set([0, track.length - 1]);
  const spans = [[0, track.length - 1]];
  for (let span = spans.pop(); span; span = spans.pop()) {
    const [first, last] = span;
    let furthest = 0;
    let distance = tolerance;
    for (let i = first + 1; i < last; i++) {
      const d = distanceToSegment(points[i], points[first], points[last]);
      if (d > distance) [furthest, distance] = [i, d];
    }
    if (furthest) {
      keep.add(furthest);
      spans.push([first, furthest], [furthest, last]);
    }
  }
  return track.filter((_, index) => keep.has(index));
}

function distanceToSegment([x, y]: number[], [ax, ay]: number[], [bx, by]: number[]) {
  const [dx, dy] = [bx - ax, by - ay];
  const lengthSquared = dx * dx + dy * dy;
  const along = lengthSquared ? ((x - ax) * dx + (y - ay) * dy) / lengthSquared : 0;
  const t = Math.max(0, Math.min(1, along));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}
