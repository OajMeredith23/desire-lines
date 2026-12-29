import { createDetailsStore, type DetailsStore } from "@/details/store";
import { toGpx } from "@/domain/gpx";
import { createGarminStore, type GarminStore } from "@/garmin/store";
import { readTrack } from "@/garmin/track";
import { loadExplorerData } from "./loadExplorerData";

/**
 * A route as recorded on its most recent ride, whose line is the one on the map. That line is
 * simplified, so this goes back to the recording. Null if the route or recording is missing.
 */
export async function loadGpx(
  routeId: string,
  store: Pick<GarminStore, "readRoutes" | "lastImport" | "readFit"> = createGarminStore(),
  detailsStore: Pick<DetailsStore, "read"> = createDetailsStore(),
): Promise<{ name: string; gpx: string } | null> {
  const { routes } = await loadExplorerData(store, detailsStore);
  const route = routes.find(({ id }) => id === routeId);
  // Sample routes have no recording.
  const recording = /^garmin-(\d+)$/.exec(route?.activityIds[0] ?? "")?.[1];
  const file = recording && (await store.readFit(Number(recording)));
  if (!route || !file) return null;
  return { name: route.name, gpx: toGpx(route.name, readTrack(file)) };
}
