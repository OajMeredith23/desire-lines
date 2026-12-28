import { summariseRoute, type RouteSummary } from "./summariseRoute";
import type { Activity, Route } from "./types";

/** Routes not yet reviewed, most ridden first, then most recent. */
export function routesToReview(
  routes: readonly Route[],
  activities: readonly Activity[],
): RouteSummary[] {
  const rides = new Map(activities.map((activity) => [activity.id, activity]));
  return routes
    .flatMap((route) => {
      const ridden = route.activityIds.flatMap((id) => rides.get(id) ?? []);
      if (route.details?.reviewed || ridden.length === 0) return [];
      return [summariseRoute(route, ridden)];
    })
    .sort((a, b) => b.times - a.times || b.lastRidden.localeCompare(a.lastRidden));
}
