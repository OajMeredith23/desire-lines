import { stat } from "node:fs/promises";
import { join } from "node:path";
import type { Activity } from "@/domain/types";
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
  writeActivities(activities: Activity[]): Promise<void>;
  /** When activities were last written. Null if nothing has been imported yet. */
  lastImport(): Promise<Date | null>;
}

/** Keeps the original recordings, and the activities made from them, in a folder. */
export function createGarminStore(folder = garminFolder()): GarminStore {
  const files = join(folder, "files");
  const activitiesFile = join(folder, "activities.json");
  const fitFile = (activityId: number) => join(files, `${activityId}.fit`);

  return {
    readFit: (activityId) => readIfPresent(fitFile(activityId)),
    writeFit: (activityId, file) => writePrivately(fitFile(activityId), file),
    async readActivities() {
      const content = await readIfPresent(activitiesFile);
      if (!content) return null;
      const activities: (Activity & { sport?: string })[] = JSON.parse(
        content.toString("utf8"),
      );
      // Earlier versions also saved other sports, and named the sport of each.
      return activities.filter(({ sport }) => !sport || sport === "ride");
    },
    writeActivities: (activities) =>
      writePrivately(activitiesFile, JSON.stringify(activities)),
    lastImport: () => ifPresent(async () => (await stat(activitiesFile)).mtime),
  };
}
