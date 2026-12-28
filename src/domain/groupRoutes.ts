import { footprintOf, similarity, type Footprint } from "./footprint";
import type { Activity, Route } from "./types";

/**
 * How much of each path must lie on the other, from 0 to 1. Lower values merge
 * more rides into each route; higher values keep more of them apart.
 */
const SAME_ROUTE = 0.85;

/**
 * Groups activities that draw much the same line on the map. Direction and
 * number of laps are ignored. The result is ordered by most recent activity.
 */
export function groupRoutes(activities: readonly Activity[]): Route[] {
  const groups: { footprint: Footprint; members: Activity[] }[] = [];

  // Oldest first, so the first ride defines the route and later ones never move it.
  for (const activity of activities.toSorted(byStart)) {
    const footprint = footprintOf(activity.geometry);
    let best: (typeof groups)[number] | undefined;
    let bestScore = SAME_ROUTE;
    for (const group of groups) {
      const score = similarity(footprint, group.footprint, bestScore);
      if (score >= bestScore) [best, bestScore] = [group, score];
    }
    if (best) best.members.push(activity);
    else groups.push({ footprint, members: [activity] });
  }

  return groups
    .map(({ members }) => ({ first: members[0], newestFirst: members.toReversed() }))
    .sort((a, b) => byStart(b.newestFirst[0], a.newestFirst[0]))
    .map(({ first, newestFirst }) => ({
      id: `route-${first.id}`,
      name: newestFirst[0].name,
      geometry: first.geometry,
      profile: first.profile,
      activityIds: newestFirst.map((activity) => activity.id),
    }));
}

function byStart(a: Activity, b: Activity): number {
  return a.startedAt.localeCompare(b.startedAt) || a.id.localeCompare(b.id);
}
