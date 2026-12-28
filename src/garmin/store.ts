import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Activity } from "@/domain/types";

/**
 * Where imported activities live. Ignored by Git: it shows where someone lives.
 * Tests set DESIRE_LINES_DATA, so that they never open the real folder.
 */
export function garminFolder(): string {
  return join(process.env.DESIRE_LINES_DATA ?? ".data", "garmin");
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

  /** Writes beside the target, then renames, so a crash never leaves half a file. */
  async function write(path: string, content: Buffer | string) {
    await mkdir(files, { recursive: true, mode: 0o700 });
    await writeFile(`${path}.partial`, content, { mode: 0o600 });
    await rename(`${path}.partial`, path);
  }

  return {
    readFit: (activityId) => readIfPresent(fitFile(activityId)),
    writeFit: (activityId, file) => write(fitFile(activityId), file),
    async readActivities() {
      const content = await readIfPresent(activitiesFile);
      if (!content) return null;
      const activities: (Activity & { sport?: string })[] = JSON.parse(
        content.toString("utf8"),
      );
      // Earlier versions also saved other sports, and named the sport of each.
      return activities.filter(({ sport }) => !sport || sport === "ride");
    },
    writeActivities: (activities) => write(activitiesFile, JSON.stringify(activities)),
    lastImport: () => ifPresent(async () => (await stat(activitiesFile)).mtime),
  };
}

function readIfPresent(path: string): Promise<Buffer | null> {
  return ifPresent(() => readFile(path));
}

async function ifPresent<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
