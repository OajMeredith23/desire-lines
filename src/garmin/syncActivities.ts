import { GarminError, type GarminClient } from "./client";
import { importActivities } from "./importActivities";
import type { GarminStore } from "./store";

export interface SyncOutcome {
  /** Activities on the map that were not there before. */
  added: number;
  /** What went wrong, in words that are safe to show. */
  problem?: string;
}

/** Imports from Garmin and describes the result. Never throws. */
export async function syncActivities(
  client: GarminClient,
  store: GarminStore,
): Promise<SyncOutcome> {
  try {
    const before = new Set((await store.readActivities())?.map(({ id }) => id));
    const { stoppedBecause, failed } = await importActivities(client, store);
    const after = (await store.readActivities()) ?? [];
    const added = after.filter(({ id }) => !before.has(id)).length;
    if (stoppedBecause) {
      return {
        added,
        problem: `Stopped early. ${stoppedBecause} Sync again to continue.`,
      };
    }
    if (failed) {
      const recordings = failed === 1 ? "1 recording" : `${failed} recordings`;
      return { added, problem: `${recordings} could not be read. Sync again to retry.` };
    }
    return { added };
  } catch (error) {
    if (error instanceof GarminError) return { added: 0, problem: error.message };
    console.error(error);
    return {
      added: 0,
      problem:
        "Your activities could not be saved. The terminal running the app has details.",
    };
  }
}
