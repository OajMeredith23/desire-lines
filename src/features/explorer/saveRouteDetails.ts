"use server";

import { createDetailsStore } from "@/details/store";
import { groupRoutes } from "@/domain/groupRoutes";
import { changeDetails, readChanges } from "@/domain/routeDetails";
import type { RouteDetails } from "@/domain/types";
import { createGarminStore } from "@/garmin/store";

/**
 * Saves what the user says about a route. Resolves with what went wrong, if anything.
 * Like syncGarmin, it has no sign-in yet and relies on the app being local.
 */
export async function saveRouteDetails(
  routeId: string,
  changes: Partial<RouteDetails>,
): Promise<string | undefined> {
  // Can be called directly, so nothing about the input is certain.
  const checked = readChanges(changes);
  if (!checked) return "That could not be saved. Shorten the name or note.";
  try {
    const routes = groupRoutes((await createGarminStore().readActivities()) ?? []);
    const route = routes.find(({ id }) => id === routeId);
    if (!route) return "Your routes have changed. Reload the page and try again.";
    await createDetailsStore().update((saved) =>
      changeDetails(routes, saved, route, checked),
    );
  } catch (error) {
    console.error(error);
    return "That could not be saved. The terminal running the app has details.";
  }
}
