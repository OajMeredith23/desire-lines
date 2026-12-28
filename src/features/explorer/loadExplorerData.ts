import { groupRoutes } from "@/domain/groupRoutes";
import { attachDetails } from "@/domain/routeDetails";
import type { Activity, Route } from "@/domain/types";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { createDetailsStore, type DetailsStore } from "@/details/store";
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
  /** False when saved details are damaged, or the routes are only samples. */
  canSaveDetails: boolean;
  detailsDamaged: boolean;
}

export async function loadExplorerData(
  store: Pick<GarminStore, "readActivities" | "lastImport"> = createGarminStore(),
  detailsStore: Pick<DetailsStore, "read"> = createDetailsStore(),
): Promise<ExplorerData> {
  const [imported, lastImport] = await Promise.all([
    store.readActivities(),
    store.lastImport(),
  ]);
  const lastSync = lastImport && toLocalMinute(lastImport);
  if (!imported) {
    return {
      routes: fixtureRoutes,
      activities: fixtureActivities,
      sample: true,
      lastSync: null,
      canSaveDetails: false,
      detailsDamaged: false,
    };
  }
  // The map is still useful without them, so a damaged file does not stop the page.
  const details = await detailsStore.read().catch((error) => {
    console.error(error);
    return null;
  });
  return {
    routes: attachDetails(groupRoutes(imported), details ?? []),
    activities: imported,
    sample: false,
    lastSync,
    canSaveDetails: details !== null,
    detailsDamaged: details === null,
  };
}

/** Written out on the server, so that it and the browser always show the same text. */
function toLocalMinute(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${toDay(date)}T${two(date.getHours())}:${two(date.getMinutes())}`;
}
