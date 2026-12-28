import { groupRoutes } from "@/domain/groupRoutes";
import type { Activity, ActivitySummary, Route } from "@/domain/types";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { createGarminStore, type GarminStore } from "@/garmin/store";

export interface ExplorerData {
  routes: Route[];
  activities: ActivitySummary[];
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
        activities: imported.map(summarise),
        sample: false,
      }
    : {
        routes: fixtureRoutes,
        activities: fixtureActivities.map(summarise),
        sample: true,
      };
}

/** Leaves out the path, which the map takes from the route. It is most of the data. */
function summarise(activity: Activity): ActivitySummary {
  const summary: Partial<Activity> = { ...activity };
  delete summary.geometry;
  return summary as ActivitySummary;
}
