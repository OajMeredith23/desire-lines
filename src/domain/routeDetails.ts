import { SURFACES, type Route, type RouteDetails, type Surface } from "./types";

export const NO_DETAILS: RouteDetails = {
  favourite: false,
  name: "",
  note: "",
  hidden: false,
  surface: null,
  reviewed: false,
};

/**
 * Details as stored. They belong to rides, because a route's id changes when an older
 * ride joins it or its oldest one is deleted.
 */
export interface SavedDetails extends RouteDetails {
  /** The rides on the route when this was saved, oldest first. */
  rideIds: string[];
}

/** Shows a route with these details. An empty name brings back the recorded one. */
export function withDetails(route: Route, details: RouteDetails): Route {
  const recordedName = route.recordedName ?? route.name;
  return { ...route, details, recordedName, name: details.name || recordedName };
}

/** Finds the saved details of every route. */
export function attachDetails(
  routes: readonly Route[],
  saved: readonly SavedDetails[],
): Route[] {
  const owners = ownersOf(routes, saved);
  return routes.map((route) =>
    withDetails(route, merge(saved.filter((_, i) => owners[i] === route.id))),
  );
}

/** Applies changes to one route. Entries whose rides are missing are kept. */
export function changeDetails(
  routes: readonly Route[],
  saved: readonly SavedDetails[],
  route: Route,
  changes: Partial<RouteDetails>,
): SavedDetails[] {
  const owners = ownersOf(routes, saved);
  const details = {
    ...merge(saved.filter((_, i) => owners[i] === route.id)),
    ...changes,
  };
  const others = saved.filter((_, i) => owners[i] !== route.id);
  const isEmpty =
    !details.favourite &&
    !details.name &&
    !details.note &&
    !details.hidden &&
    !details.surface &&
    !details.reviewed;
  return isEmpty
    ? others
    : [...others, { rideIds: route.activityIds.toReversed(), ...details }];
}

/** The id of the route holding the oldest ride that still exists, for each entry. */
function ownersOf(routes: readonly Route[], saved: readonly SavedDetails[]) {
  const routeOf = new Map(
    routes.flatMap(({ id, activityIds }) => activityIds.map((ride) => [ride, id])),
  );
  return saved.map(({ rideIds }) => {
    const ride = rideIds.find((id) => routeOf.has(id));
    return ride && routeOf.get(ride);
  });
}

/** Combines entries whose routes have become one. */
function merge(entries: readonly RouteDetails[]): RouteDetails {
  if (entries.length === 0) return NO_DETAILS;
  const notes = entries.map(({ note }) => note).filter(Boolean);
  return {
    favourite: entries.some(({ favourite }) => favourite),
    name: entries.find(({ name }) => name)?.name ?? "",
    note: [...new Set(notes)].join("\n"),
    hidden: entries.every(({ hidden }) => hidden),
    surface: entries.find(({ surface }) => surface)?.surface ?? null,
    reviewed: entries.some(({ reviewed }) => reviewed),
  };
}

export const NAME_LENGTH = 80;
/** Long enough to hold two notes that were joined. */
export const NOTE_LENGTH = 1000;

export function isSurface(value: unknown): value is Surface {
  return SURFACES.some((surface) => surface === value);
}

/** Keeps only known fields. Null if any has the wrong type or is too long. */
export function readChanges(input: unknown): Partial<RouteDetails> | null {
  if (typeof input !== "object" || input === null) return null;
  const { favourite, hidden, name, note, surface, reviewed } = input as Record<
    string,
    unknown
  >;
  const isFlag = (value: unknown) => value === undefined || typeof value === "boolean";
  const isText = (value: unknown, longest: number) =>
    value === undefined || (typeof value === "string" && value.length <= longest);
  const valid =
    isFlag(favourite) &&
    isFlag(hidden) &&
    isFlag(reviewed) &&
    isText(name, NAME_LENGTH) &&
    isText(note, NOTE_LENGTH) &&
    (surface === undefined || surface === null || isSurface(surface));
  if (!valid) return null;
  return Object.fromEntries(
    Object.entries({ favourite, hidden, name, note, surface, reviewed }).filter(
      ([, v]) => v !== undefined,
    ),
  );
}
