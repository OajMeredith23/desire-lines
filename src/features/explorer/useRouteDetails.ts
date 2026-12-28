"use client";

import { useMemo, useState } from "react";
import { NO_DETAILS, withDetails } from "@/domain/routeDetails";
import type { Route, RouteDetails } from "@/domain/types";

export type SaveDetails = (
  routeId: string,
  changes: Partial<RouteDetails>,
) => Promise<string | undefined>;

/**
 * Shows changes at once and saves them behind the scenes. The page is not loaded
 * again, as that would send the path of every ride.
 */
export function useRouteDetails(loaded: readonly Route[], onSave: SaveDetails) {
  const [source, setSource] = useState(loaded);
  const [changed, setChanged] = useState<ReadonlyMap<string, RouteDetails>>(new Map());
  // A sync brings new routes, which already carry everything saved.
  if (source !== loaded) {
    setSource(loaded);
    setChanged(new Map());
  }

  const routes = useMemo(
    () =>
      loaded.map((route) => {
        const details = changed.get(route.id);
        return details ? withDetails(route, details) : route;
      }),
    [loaded, changed],
  );

  function apply(route: Route, changes: Partial<RouteDetails>) {
    setChanged((before) => {
      const details = before.get(route.id) ?? route.details ?? NO_DETAILS;
      return new Map(before).set(route.id, { ...details, ...changes });
    });
  }

  async function save(route: Route, changes: Partial<RouteDetails>) {
    const details = route.details ?? NO_DETAILS;
    const keys = Object.keys(changes) as (keyof RouteDetails)[];
    const previous = Object.fromEntries(keys.map((key) => [key, details[key]]));
    apply(route, changes);
    const problem = await onSave(route.id, changes).catch(
      () => "The app did not respond. Check that it is still running.",
    );
    if (problem) apply(route, previous);
    return problem;
  }

  return { routes, save };
}
