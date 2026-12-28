import type { Activity, Route } from "./types";

/** What riding a route is usually like. */
export interface RouteSummary {
  route: Route;
  /** Medians over every ride on the route, so that one unusual day changes little. */
  distance: number;
  /** Moving time, in seconds. */
  duration: number;
  elevationGain: number;
  /** Local wall-clock time, as in `Activity.startedAt`. */
  lastRidden: string;
  times: number;
}

/** Give it every ride on the route, and at least one. */
export function summariseRoute(route: Route, rides: readonly Activity[]): RouteSummary {
  return {
    route,
    distance: median(rides.map((ride) => ride.distance)),
    duration: median(rides.map((ride) => ride.duration)),
    elevationGain: median(rides.map((ride) => ride.elevationGain)),
    lastRidden: rides.map((ride) => ride.startedAt).reduce((a, b) => (a > b ? a : b)),
    times: rides.length,
  };
}

function median(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
