import { footprintOf, similarity, type Footprint } from "./footprint";
import { NO_DETAILS } from "./routeDetails";
import type { Activity, Position, Route, Surface } from "./types";

/** What there is room for on a ride. */
export interface RideGoal {
  measure: "time" | "distance";
  /** Seconds of riding, or metres. */
  amount: number;
  /** Any ride at least this big will do. */
  orMore: boolean;
}

export interface SuggestOptions {
  /** Includes routes that start far from the usual place. */
  furtherAway?: boolean;
  /**
   * Leaves out the other surface, even to fill a gap. Null means any. Unmarked routes
   * count as road.
   */
  surface?: Surface | null;
}

export interface Suggestion {
  route: Route;
  /** Medians over every ride on the route, so that one unusual day changes little. */
  distance: number;
  /** Moving time, in seconds. */
  duration: number;
  elevationGain: number;
  /** Local wall-clock time, as in `Activity.startedAt`. */
  lastRidden: string;
  times: number;
  /** Set when it misses the goal, and is offered because too few routes match. */
  misses?: "under" | "over";
}

export interface RideIdeas {
  /** Three at a time, best first. Only the last can hold fewer. */
  pages: Suggestion[][];
  /** How many of them match the goal. */
  matching: number;
}

export const PAGE_SIZE = 3;
/** How far from the goal still counts as a match. */
const TOLERANCE = 0.15;
/** Metres. Starts this close together count as the same place. */
const SAME_START = 1000;
/** Metres from the usual start. */
const NEARBY = 5000;
/** Routes that share more than this much of their roads are too alike to show together. */
const ALIKE = 0.5;

/**
 * Picks routes to ride again: favourites first, then the rest, each with the one ridden
 * longest ago first.
 */
export function suggestRoutes(
  routes: readonly Route[],
  activities: readonly Activity[],
  goal: RideGoal,
  { furtherAway = false, surface = null }: SuggestOptions = {},
): RideIdeas {
  const rides = new Map(activities.map((activity) => [activity.id, activity]));
  const home = furtherAway ? undefined : usualStart(activities);
  const candidates = routes.flatMap((route) => {
    const ridden = route.activityIds.flatMap((id) => rides.get(id) ?? []);
    const details = route.details ?? NO_DETAILS;
    if (details.hidden || ridden.length === 0) return [];
    if (surface && (details.surface ?? "road") !== surface) return [];
    // Any of them, as a route may have been ridden in both directions.
    const near =
      !home || ridden.some((ride) => metresBetween(ride.geometry[0], home) <= NEARBY);
    return near ? [summarise(route, ridden)] : [];
  });

  const size = (idea: Suggestion) =>
    goal.measure === "time" ? idea.duration : idea.distance;
  const matches = (idea: Suggestion) => {
    const difference = size(idea) - goal.amount;
    if (goal.orMore && difference > 0) return true;
    return Math.abs(difference) <= goal.amount * TOLERANCE;
  };
  const alike = createComparison();
  const matching = candidates.filter(matches);
  // Closest first, to fill the last places on a page.
  const nearest = candidates
    .filter((idea) => !matches(idea))
    .sort((a, b) => Math.abs(size(a) - goal.amount) - Math.abs(size(b) - goal.amount));

  const pages: Suggestion[][] = [];
  let left = matching;
  while (left.length > 0 || pages.length === 0) {
    const page = distinct(left, alike).sort(byTurn).slice(0, PAGE_SIZE);
    left = left.filter((idea) => !page.includes(idea));
    for (const idea of nearest) {
      if (page.length === PAGE_SIZE) break;
      if (pages.flat().some(({ route }) => route.id === idea.route.id)) continue;
      if (page.some((other) => alike(other.route, idea.route))) continue;
      page.push({ ...idea, misses: size(idea) < goal.amount ? "under" : "over" });
    }
    if (page.length === 0) break;
    pages.push(page);
  }
  return { pages, matching: matching.length };
}

function summarise(route: Route, rides: readonly Activity[]): Suggestion {
  return {
    route,
    distance: median(rides.map((ride) => ride.distance)),
    duration: median(rides.map((ride) => ride.duration)),
    elevationGain: median(rides.map((ride) => ride.elevationGain)),
    lastRidden: rides.map((ride) => ride.startedAt).reduce((a, b) => (a > b ? a : b)),
    times: rides.length,
  };
}

const isFavourite = ({ route }: Suggestion) => Boolean(route.details?.favourite);

/** The order in which routes are offered. */
function byTurn(a: Suggestion, b: Suggestion): number {
  return (
    Number(isFavourite(b)) - Number(isFavourite(a)) ||
    a.lastRidden.localeCompare(b.lastRidden)
  );
}

/** Keeps one of each set of routes that are alike: a favourite, or the most ridden. */
function distinct(
  ideas: readonly Suggestion[],
  alike: (a: Route, b: Route) => boolean,
): Suggestion[] {
  const kept: Suggestion[] = [];
  const bestFirst = ideas.toSorted(
    (a, b) =>
      Number(isFavourite(b)) - Number(isFavourite(a)) ||
      b.times - a.times ||
      byTurn(a, b),
  );
  for (const idea of bestFirst) {
    if (!kept.some((other) => alike(other.route, idea.route))) kept.push(idea);
  }
  return kept;
}

/** Kept between calls, as working them out is slow and paths never change. */
const footprints = new WeakMap<Position[], Footprint>();

/** Remembers its answers, as the same routes are compared again for each page. */
function createComparison() {
  const answers = new Map<string, boolean>();
  const footprint = ({ geometry }: Route) => {
    const known = footprints.get(geometry) ?? footprintOf(geometry);
    footprints.set(geometry, known);
    return known;
  };
  return (a: Route, b: Route): boolean => {
    const pair = a.id < b.id ? `${a.id} ${b.id}` : `${b.id} ${a.id}`;
    const known =
      answers.get(pair) ?? similarity(footprint(a), footprint(b), ALIKE) > ALIKE;
    answers.set(pair, known);
    return known;
  };
}

/** The start with the most others close to it. */
export function usualStart(activities: readonly Activity[]): Position | undefined {
  // Most rides begin at the same few doors, so those are counted together.
  const doors = new Map<string, { start: Position; rides: number }>();
  for (const { geometry } of activities) {
    if (geometry.length === 0) continue;
    const [start] = geometry;
    // About 100 metres.
    const key = start.map((degrees) => degrees.toFixed(3)).join();
    const door = doors.get(key) ?? { start, rides: 0 };
    door.rides++;
    doors.set(key, door);
  }

  let best: Position | undefined;
  let most = 0;
  for (const { start } of doors.values()) {
    let close = 0;
    for (const other of doors.values()) {
      if (metresBetween(start, other.start) <= SAME_START) close += other.rides;
    }
    if (close > most) [best, most] = [start, close];
  }
  return best;
}

/** Accurate enough over the few kilometres that matter here. */
function metresBetween([lng1, lat1]: Position, [lng2, lat2]: Position): number {
  const metresPerDegree = 111_320;
  const east = (lng2 - lng1) * Math.cos((((lat1 + lat2) / 2) * Math.PI) / 180);
  return Math.hypot(east, lat2 - lat1) * metresPerDegree;
}

function median(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
