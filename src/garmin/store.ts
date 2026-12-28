import { stat } from "node:fs/promises";
import { join } from "node:path";
import { groupRoutes } from "@/domain/groupRoutes";
import type { Activity, Route } from "@/domain/types";
import { dataFolder, ifPresent, readIfPresent, writePrivately } from "@/lib/dataFiles";

/** Where imported activities live. */
export function garminFolder(): string {
  return join(dataFolder(), "garmin");
}

export interface GarminStore {
  readFit(activityId: number): Promise<Buffer | null>;
  writeFit(activityId: number, file: Buffer): Promise<void>;
  /** Bike rides only. Null if nothing has been imported yet. */
  readActivities(): Promise<Activity[] | null>;
  /** The same rides without their heights, and their routes. Null if nothing has been imported yet. */
  readRoutes(): Promise<RiddenRoutes | null>;
  writeActivities(activities: Activity[]): Promise<void>;
  /** When activities were last written. Null if nothing has been imported yet. */
  lastImport(): Promise<Date | null>;
}

/** Rides with the routes they make. Shared between requests, so never change them. */
export interface RiddenRoutes {
  activities: Activity[];
  routes: Route[];
}

// Working out the routes takes seconds for a long history, so it is done once per import.
const ridden = new Map<string, { version: string; result: Promise<RiddenRoutes> }>();

/** Keeps the original recordings, and the activities made from them, in a folder. */
export function createGarminStore(folder = garminFolder()): GarminStore {
  const files = join(folder, "files");
  const activitiesFile = join(folder, "activities.json");
  const fitFile = (activityId: number) => join(files, `${activityId}.fit`);

  async function readActivities() {
    const content = await readIfPresent(activitiesFile);
    if (!content) return null;
    const activities: (Activity & { sport?: string })[] = JSON.parse(
      content.toString("utf8"),
    );
    // Earlier versions also saved other sports, and named the sport of each.
    return activities.filter(({ sport }) => !sport || sport === "ride");
  }

  return {
    readFit: (activityId) => readIfPresent(fitFile(activityId)),
    writeFit: (activityId, file) => writePrivately(fitFile(activityId), file),
    readActivities,
    async readRoutes() {
      const file = await ifPresent(() => stat(activitiesFile));
      if (!file) return null;
      // Each import replaces the file, which changes all of these.
      const version = `${file.ino} ${file.mtimeMs} ${file.size}`;
      const known = ridden.get(activitiesFile);
      if (known?.version === version) return known.result;
      const result = readActivities().then((activities) => ({
        // Each route has the only heights that are shown, so the page need not load the rest.
        activities: (activities ?? []).map((ride) => ({ ...ride, profile: undefined })),
        routes: groupRoutes(activities ?? []),
      }));
      ridden.set(activitiesFile, { version, result });
      // Tried again next time if the file could not be read.
      result.catch(() => ridden.delete(activitiesFile));
      return result;
    },
    writeActivities: (activities) =>
      writePrivately(activitiesFile, JSON.stringify(activities)),
    lastImport: () => ifPresent(async () => (await stat(activitiesFile)).mtime),
  };
}
