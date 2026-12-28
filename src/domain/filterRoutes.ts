import type { ActivitySummary, Route, RouteFilters } from "./types";

export const NO_FILTERS: RouteFilters = { days: {}, distance: null, tags: [] };

export interface RouteMatch {
  route: Route;
  /** The activities on this route that match the filters, newest first. */
  activities: ActivitySummary[];
}

export function hasActiveFilters({ days, distance, tags }: RouteFilters): boolean {
  return Boolean(days.from || days.to || distance || tags.length);
}

function matches(
  activity: ActivitySummary,
  { days, distance, tags }: RouteFilters,
): boolean {
  const day = activity.startedAt.slice(0, 10);
  if (days.from && day < days.from) return false;
  if (days.to && day > days.to) return false;
  if (distance && (activity.distance < distance[0] || activity.distance > distance[1])) {
    return false;
  }
  return tags.length === 0 || tags.some((tag) => activity.tags.includes(tag));
}

/** Routes with at least one activity that satisfies every filter. */
export function filterRoutes(
  routes: readonly Route[],
  activities: readonly ActivitySummary[],
  filters: RouteFilters,
): RouteMatch[] {
  const matching = new Map(
    activities.filter((a) => matches(a, filters)).map((a) => [a.id, a]),
  );
  return routes
    .map((route) => ({
      route,
      activities: route.activityIds
        .flatMap((id) => matching.get(id) ?? [])
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
    }))
    .filter((match) => match.activities.length > 0);
}
