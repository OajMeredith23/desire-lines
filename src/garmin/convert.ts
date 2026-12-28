import type { Activity, Position, ProfilePoint } from "@/domain/types";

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

/** Bike rides at a real place, so not virtual or indoor ones. */
export function isRide(typeKey: string): boolean {
  if (/virtual|indoor|motor/.test(typeKey)) return false;
  return /cycling|biking|e_bike|cyclocross|bmx|mtb/.test(typeKey);
}

/** Null when there is nothing to draw on a map. */
export function toActivity(
  garmin: GarminActivity,
  geometry: Position[],
  profile?: ProfilePoint[],
): Activity | null {
  if (!isRide(garmin.activityType.typeKey) || geometry.length < 2) return null;
  return {
    id: `garmin-${garmin.activityId}`,
    source: "garmin",
    sourceUrl: `https://connect.garmin.com/app/activity/${garmin.activityId}`,
    name: garmin.activityName || "Ride",
    startedAt: garmin.startTimeLocal.replace(" ", "T"),
    distance: garmin.distance ?? 0,
    duration: garmin.movingDuration ?? garmin.duration ?? 0,
    elevationGain: garmin.elevationGain ?? 0,
    tags: [],
    geometry,
    profile,
  };
}
