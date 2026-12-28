import { groupRoutes } from "@/domain/groupRoutes";
import type { Activity, Route } from "@/domain/types";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { createGarminStore, type GarminStore } from "@/garmin/store";

export interface ExplorerData {
  routes: Route[];
  /** With their paths, to find every one that passes through a clicked place. */
  activities: Activity[];
  /** True when nothing has been imported, so the routes are invented. */
  sample: boolean;
}

export async function loadExplorerData(
  store: Pick<GarminStore, "readActivities"> = createGarminStore(),
): Promise<ExplorerData> {
  const imported = await store.readActivities();
  return imported
    ? {
        routes: groupRoutes(imported),
        activities: imported,
        sample: false,
      }
    : {
        routes: fixtureRoutes,
        activities: fixtureActivities,
        sample: true,
      };
}
