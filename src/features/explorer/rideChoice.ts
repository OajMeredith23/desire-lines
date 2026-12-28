import { DEFAULT_GOAL, goalOf } from "@/domain/rideGoal";
import { isSurface } from "@/domain/routeDetails";
import type { RideGoal } from "@/domain/suggestRoutes";
import type { Surface } from "@/domain/types";

/** What was last asked for on the ideas screen. */
export interface RideChoice {
  goal: RideGoal;
  /** Includes routes that start far from the usual place. */
  furtherAway: boolean;
  /** Null means any. */
  surface: Surface | null;
}

export const DEFAULT_CHOICE: RideChoice = {
  goal: DEFAULT_GOAL,
  furtherAway: false,
  surface: null,
};

const STORAGE_KEY = "ride-choice";

/** The last choice made on this device. */
export function readChoice(): RideChoice {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    const { measure, amount } = saved.goal;
    if (measure !== "time" && measure !== "distance") return DEFAULT_CHOICE;
    if (!Number.isFinite(amount)) return DEFAULT_CHOICE;
    return {
      goal: goalOf(measure, amount),
      furtherAway: saved.furtherAway === true,
      surface: isSurface(saved.surface) ? saved.surface : null,
    };
  } catch {
    // Nothing saved, or storage is blocked.
    return DEFAULT_CHOICE;
  }
}

export function saveChoice(choice: RideChoice) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
  } catch {
    // Storage can be blocked. The choice still applies until the page closes.
  }
}
