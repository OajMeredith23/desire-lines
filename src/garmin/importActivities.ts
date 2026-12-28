import type { Activity, Position } from "@/domain/types";
import { GarminError, type GarminClient } from "./client";
import { isRide, toActivity } from "./convert";
import type { GarminStore } from "./store";
import { readTrack, simplify, toProfile } from "./track";

/** Close enough that the line looks the same at street level. */
const TOLERANCE_METRES = 5;
/** Less than the error in most recorded heights. */
const HEIGHT_TOLERANCE_METRES = 3;

export interface ImportResult {
  /** Activities now ready for the map. */
  imported: number;
  /** How many of those recorded height, for elevation graphs. */
  withHeight: number;
  /** Files fetched this time. The rest were already on disk. */
  downloaded: number;
  /** Other sports, and virtual or indoor rides. */
  notRides: number;
  withoutGps: number;
  /** Files that could not be fetched or read. The next import tries again. */
  failed: number;
  /** Why the import ended early, if it did. */
  stoppedBecause?: string;
}

/**
 * Brings the store up to date with Garmin. Safe to interrupt: each recording is
 * saved as it arrives and is not fetched again.
 */
export async function importActivities(
  client: GarminClient,
  store: GarminStore,
  onProgress?: (done: number, total: number) => void,
): Promise<ImportResult> {
  const all = await client.listActivities();
  const rides = all.filter(({ activityType }) => isRide(activityType.typeKey));
  const result: ImportResult = {
    imported: 0,
    withHeight: 0,
    downloaded: 0,
    notRides: all.length - rides.length,
    withoutGps: 0,
    failed: 0,
  };
  const activities: Activity[] = [];

  for (const [index, garmin] of rides.entries()) {
    try {
      const saved = await store.readFit(garmin.activityId);
      // After an early stop, still use everything already on disk.
      if (!saved && result.stoppedBecause) continue;

      const file = saved ?? (await client.downloadFit(garmin.activityId));
      const track = file ? readTrack(file) : [];
      // Saved only once it has been read, so a damaged download is fetched again.
      if (file && !saved) {
        await store.writeFit(garmin.activityId, file);
        result.downloaded++;
      }
      const path = track.map(({ position }) => position);
      const activity = toActivity(
        garmin,
        simplify(path, TOLERANCE_METRES).map(round),
        toProfile(track, HEIGHT_TOLERANCE_METRES),
      );
      if (activity) activities.push(activity);
      else result.withoutGps++;
    } catch (error) {
      if (error instanceof GarminError && error.status !== 404) {
        result.stoppedBecause = error.message;
      } else if (isSystemError(error)) {
        throw error;
      } else {
        result.failed++;
      }
    }
    onProgress?.(index + 1, rides.length);
  }

  result.imported = activities.length;
  result.withHeight = activities.filter(({ profile }) => profile).length;
  await store.writeActivities(activities);
  return result;
}

/** A full disk or a permissions problem would affect every file, so give up. */
function isSystemError(error: unknown): boolean {
  return error instanceof Error && "syscall" in error;
}

/** Five decimal places is about one metre. */
function round([lng, lat]: Position): Position {
  return [Number(lng.toFixed(5)), Number(lat.toFixed(5))];
}
