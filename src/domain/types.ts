import type { DayRange } from "@/lib/day";
import type { NumberRange } from "@/lib/range";

/** Where an activity came from. */
export type Source = "garmin" | "strava";

export const TAGS = ["commute", "race", "workout", "long"] as const;
export type Tag = (typeof TAGS)[number];

export type Position = [longitude: number, latitude: number];

/** Metres from the start, and metres above sea level. */
export type ProfilePoint = [distance: number, height: number];

/** A circle on the ground. */
export interface Place {
  centre: Position;
  /** Metres. */
  radius: number;
}

/** What we show about one recorded ride. Independent of provider. */
export interface ActivitySummary {
  id: string;
  source: Source;
  /** Page for this activity on the source platform. */
  sourceUrl: string;
  name: string;
  /** Local wall-clock time where it happened: `YYYY-MM-DDTHH:mm:ss`, no zone. */
  startedAt: string;
  /** Metres. */
  distance: number;
  /** Moving time, in seconds. */
  duration: number;
  /** Metres. */
  elevationGain: number;
  tags: Tag[];
}

/** A ride with its recorded path. Importers map onto this shape. */
export interface Activity extends ActivitySummary {
  geometry: Position[];
  /** Left out when height was not recorded. */
  profile?: ProfilePoint[];
}

export const SURFACES = ["road", "gravel"] as const;
export type Surface = (typeof SURFACES)[number];

/** What the user has said about a route. */
export interface RouteDetails {
  favourite: boolean;
  /** Empty to use the recorded name. */
  name: string;
  note: string;
  /** Never suggested as a ride idea. Still on the map. */
  hidden: boolean;
  /** Null until the user says. */
  surface: Surface | null;
  /** Dealt with on the review screen, even if only skipped. */
  reviewed: boolean;
}

/** A path on the map, shared by every activity that followed much the same way. */
export interface Route {
  id: string;
  name: string;
  geometry: Position[];
  /** From the ride that gave the route its line. Left out if it has no heights. */
  profile?: ProfilePoint[];
  /** Newest first. */
  activityIds: string[];
  details?: RouteDetails;
  /** The name before the user changed it. */
  recordedName?: string;
}

export interface RouteFilters {
  days: DayRange;
  /** Metres, inclusive. `null` means any distance. */
  distance: NumberRange | null;
  /** An activity matches if it has any of these. Empty means any. */
  tags: Tag[];
}

export type Units = "metric" | "imperial";
