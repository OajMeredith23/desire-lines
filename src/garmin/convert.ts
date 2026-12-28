import { SPORT_LABELS } from "@/domain/labels";
import type { Activity, Position, Sport } from "@/domain/types";

/** The parts of Garmin's activity summary that we use. */
export interface GarminActivity {
  activityId: number;
  activityName?: string | null;
  /** Local time as `YYYY-MM-DD HH:mm:ss`. */
  startTimeLocal: string;
  activityType: { typeKey: string };
  /** Metres. */
  distance?: number | null;
  /** Seconds. */
  duration?: number | null;
  movingDuration?: number | null;
  /** Metres. */
  elevationGain?: number | null;
}

/** Null for activities that did not happen at a real place, such as virtual rides. */
export function toSport(typeKey: string): Sport | null {
  if (/virtual|indoor|treadmill/.test(typeKey)) return null;
  if (/cycling|biking|cyclocross|bmx/.test(typeKey)) return "ride";
  if (/running/.test(typeKey)) return "run";
  if (/walking/.test(typeKey)) return "walk";
  if (/hiking/.test(typeKey)) return "hike";
  return "other";
}

/** Null when there is nothing to draw on a map. */
export function toActivity(
  garmin: GarminActivity,
  geometry: Position[],
): Activity | null {
  const sport = toSport(garmin.activityType.typeKey);
  if (!sport || geometry.length < 2) return null;
  return {
    id: `garmin-${garmin.activityId}`,
    source: "garmin",
    sourceUrl: `https://connect.garmin.com/app/activity/${garmin.activityId}`,
    name: garmin.activityName || SPORT_LABELS[sport],
    sport,
    startedAt: garmin.startTimeLocal.replace(" ", "T"),
    distance: garmin.distance ?? 0,
    duration: garmin.movingDuration ?? garmin.duration ?? 0,
    elevationGain: garmin.elevationGain ?? 0,
    tags: [],
    geometry,
  };
}
