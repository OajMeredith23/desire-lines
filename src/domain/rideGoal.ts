import { formatDistance, formatDuration } from "./format";
import type { RideGoal } from "./suggestRoutes";
import type { Units } from "./types";

const MINUTE = 60;
const HOUR = 60 * MINUTE;

/** What can be chosen. The largest amount means that much or more. */
export const GOALS = {
  time: {
    quick: [HOUR, 2 * HOUR, 3 * HOUR, 4 * HOUR],
    step: 15 * MINUTE,
    min: 30 * MINUTE,
    max: 4 * HOUR,
  },
  distance: {
    quick: [25_000, 50_000, 75_000, 100_000],
    step: 5000,
    min: 10_000,
    max: 100_000,
  },
} as const;

export const DEFAULT_GOAL: RideGoal = goalOf("time", 2 * HOUR);

/** Keeps the amount within what can be chosen. */
export function goalOf(measure: RideGoal["measure"], amount: number): RideGoal {
  const { min, max } = GOALS[measure];
  const kept = Math.max(min, Math.min(max, amount));
  return { measure, amount: kept, orMore: kept === max };
}

/** For example "2h", "1h 15m", "50 km" or "4h or more". */
export function formatGoal({ measure, amount, orMore }: RideGoal, units?: Units): string {
  const text =
    measure === "time"
      ? formatDuration(amount).replace(/ 0m$/, "")
      : formatDistance(amount, units).replace(".0 ", " ");
  return orMore ? `${text} or more` : text;
}
