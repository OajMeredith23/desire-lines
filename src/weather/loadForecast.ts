import type { Forecast } from "@/domain/forecast";
import { usualStart } from "@/domain/suggestRoutes";
import { createGarminStore, type GarminStore } from "@/garmin/store";
import { fetchForecast, roughly } from "./openMeteo";

/** How long a forecast is used before asking again. */
const FRESH = 30 * 60_000;

let latest: { place: string; at: number; forecast: Promise<Forecast> } | undefined;

/** The weather where most rides begin. Null before any are imported. */
export async function loadForecast(
  store: Pick<GarminStore, "readRoutes"> = createGarminStore(),
  ask: typeof fetchForecast = fetchForecast,
  now = Date.now(),
): Promise<Forecast | null> {
  const start = usualStart((await store.readRoutes())?.activities ?? []);
  if (!start) return null;
  const place = roughly(start).join();
  if (latest?.place === place && now - latest.at < FRESH) return latest.forecast;

  const asked = { place, at: now, forecast: ask(start) };
  latest = asked;
  // Asked again next time if it could not be loaded.
  asked.forecast.catch(() => {
    if (latest === asked) latest = undefined;
  });
  return asked.forecast;
}
