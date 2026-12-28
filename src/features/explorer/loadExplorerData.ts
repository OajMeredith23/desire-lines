import { groupRoutes } from "@/domain/groupRoutes";
import type { Activity, Route } from "@/domain/types";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { toDay } from "@/lib/day";
import { createGarminStore, type GarminStore } from "@/garmin/store";

export interface ExplorerData {
  routes: Route[];
  /** With their paths, to find every one that passes through a clicked place. */
  activities: Activity[];
  /** True when nothing has been imported, so the routes are invented. */
  sample: boolean;
  /** Local wall-clock time, `YYYY-MM-DDTHH:mm`. Null if nothing has been imported. */
  lastSync: string | null;
}

export async function loadExplorerData(
  store: Pick<GarminStore, "readActivities" | "lastImport"> = createGarminStore(),
): Promise<ExplorerData> {
  const [imported, lastImport] = await Promise.all([
    store.readActivities(),
    store.lastImport(),
  ]);
  const lastSync = lastImport && toLocalMinute(lastImport);
  return imported
    ? {
        routes: groupRoutes(imported),
        activities: imported,
        sample: false,
        lastSync,
      }
    : {
        routes: fixtureRoutes,
        activities: fixtureActivities,
        sample: true,
        lastSync: null,
      };
}

/** Written out on the server, so that it and the browser always show the same text. */
function toLocalMinute(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${toDay(date)}T${two(date.getHours())}:${two(date.getMinutes())}`;
}
