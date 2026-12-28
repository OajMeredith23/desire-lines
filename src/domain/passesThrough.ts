import { distanceToSegment } from "@/lib/distanceToSegment";
import type { RouteMatch } from "./filterRoutes";
import type { Activity, Place, Position } from "./types";

const METRES_PER_DEGREE = 111_320;

/** Whether any part of the path, not only its recorded points, lies in the place. */
export function passesThrough(path: readonly Position[], place: Place): boolean {
  const [lng, lat] = place.centre;
  const eastScale = METRES_PER_DEGREE * Math.cos((lat * Math.PI) / 180);
  // Metres from the centre. Flat is accurate enough over such a short distance.
  const toMetres = (position: Position) =>
    [(position[0] - lng) * eastScale, (position[1] - lat) * METRES_PER_DEGREE] as const;

  return path.some(
    (position, i) =>
      distanceToSegment([0, 0], toMetres(position), toMetres(path[i + 1] ?? position)) <=
      place.radius,
  );
}

/**
 * Keeps the activities that passed through the place, and their routes. Checks each activity's
 * own path, as those on one route can differ in places.
 */
export function matchesThrough(
  place: Place,
  matches: readonly RouteMatch[],
  activities: readonly Activity[],
): RouteMatch[] {
  const through = new Set(
    activities.filter((a) => passesThrough(a.geometry, place)).map((a) => a.id),
  );
  return matches
    .map(({ route, activities }) => ({
      route,
      activities: activities.filter((a) => through.has(a.id)),
    }))
    .filter((match) => match.activities.length > 0);
}
