import { formatDistance, formatElevation } from "./format";
import type { ProfilePoint, Units } from "./types";

export interface Climb {
  /** Metres from the start of the route. */
  from: number;
  to: number;
  /** Metres gained. */
  gain: number;
}

/** Metres. Smaller rises are too slight to call a climb, and may only be GPS error. */
const SMALLEST_CLIMB = 20;
/** On a hilly route, rises smaller than this part of its whole height are left out. */
const SMALLEST_SHARE = 0.1;

export function heightRange(
  profile: readonly ProfilePoint[],
): [low: number, high: number] {
  return profile.reduce<[number, number]>(
    ([low, high], [, height]) => [Math.min(low, height), Math.max(high, height)],
    [Infinity, -Infinity],
  );
}

/** The climbs that stand out. A dip smaller than the smallest climb does not split one. */
export function findClimbs(profile: readonly ProfilePoint[]): Climb[] {
  if (profile.length === 0) return [];
  const [low, high] = heightRange(profile);
  const smallest = Math.max(SMALLEST_CLIMB, (high - low) * SMALLEST_SHARE);
  const climbs: Climb[] = [];
  let bottom = profile[0];
  let top = profile[0];
  const finish = () => {
    const gain = top[1] - bottom[1];
    if (gain >= smallest) climbs.push({ from: bottom[0], to: top[0], gain });
  };
  for (const point of profile) {
    if (point[1] > top[1]) {
      top = point;
    } else if (top[1] - point[1] >= smallest) {
      finish();
      bottom = top = point;
    } else if (point[1] <= bottom[1]) {
      bottom = top = point;
    }
  }
  finish();
  return climbs;
}

/** The graph in words, for example "3 main climbs. The biggest is 180 m, from…". */
export function describeProfile(profile: readonly ProfilePoint[], units?: Units): string {
  const climbs = findClimbs(profile);
  if (climbs.length === 0) return "No climbs that stand out.";
  const { gain, from, to } = climbs.reduce((a, b) => (b.gain > a.gain ? b : a));
  const start = from === 0 ? "the start" : formatDistance(from, units);
  const biggest = `${formatElevation(gain, units)}, from ${start} to ${formatDistance(to, units)}`;
  return climbs.length === 1
    ? `One main climb of ${biggest}.`
    : `${climbs.length} main climbs. The biggest is ${biggest}.`;
}

/** The height at a distance from the start, on a straight line between known points. */
export function heightAt(profile: readonly ProfilePoint[], distance: number): number {
  const next = profile.findIndex(([along]) => along >= distance);
  if (next === -1) return profile[profile.length - 1][1];
  const [toDistance, toHeight] = profile[next];
  if (next === 0) return toHeight;
  const [fromDistance, fromHeight] = profile[next - 1];
  const share = (distance - fromDistance) / (toDistance - fromDistance || 1);
  return fromHeight + (toHeight - fromHeight) * share;
}
