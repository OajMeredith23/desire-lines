"use client";

import { useMemo, useState } from "react";
import { NO_DETAILS } from "@/domain/routeDetails";
import { routesToReview } from "@/domain/routesToReview";
import type { Activity, Route, RouteDetails } from "@/domain/types";

interface Decision {
  routeId: string;
  /** What it replaced. */
  before: Partial<RouteDetails>;
}

type Save = (route: Route, changes: Partial<RouteDetails>) => Promise<string | undefined>;

/** Works through the routes not yet reviewed. What is left is saved, not kept here. */
export function useReview(
  routes: readonly Route[],
  activities: readonly Activity[],
  save: Save,
) {
  const [past, setPast] = useState<Decision[]>([]);
  const [problem, setProblem] = useState<string>();
  const left = useMemo(() => routesToReview(routes, activities), [routes, activities]);

  const last = past.at(-1);
  // Gone if a sync has since changed the routes.
  const lastRoute = last && routes.find(({ id }) => id === last.routeId);

  /** Changes the first route left without moving on. */
  async function change(changes: Partial<RouteDetails>) {
    setProblem(undefined);
    const result = await save(left[0].route, changes);
    setProblem(result);
    return result;
  }

  /** Finishes with the first route left. */
  async function decide(changes: Partial<RouteDetails> = {}) {
    const { route } = left[0];
    const { favourite, hidden } = route.details ?? NO_DETAILS;
    const decision = {
      routeId: route.id,
      before: { favourite, hidden, reviewed: false },
    };
    setPast((earlier) => [...earlier, decision]);
    // When it cannot be saved the route comes back, so there is nothing to undo.
    if (await change({ ...changes, reviewed: true })) {
      setPast((earlier) => earlier.filter((other) => other !== decision));
    }
  }

  async function undo() {
    if (!last || !lastRoute) return;
    setPast((earlier) => earlier.slice(0, -1));
    setProblem(undefined);
    setProblem(await save(lastRoute, last.before));
  }

  return { left, problem, change, decide, undo: lastRoute && undo };
}

export type Review = ReturnType<typeof useReview>;
