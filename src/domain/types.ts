import type { DayRange } from "@/lib/day";
import type { NumberRange } from "@/lib/range";

/** Where an activity came from. */
export type Source = "garmin" | "strava";

export const SPORTS = ["ride", "run", "walk", "hike", "other"] as const;
export type Sport = (typeof SPORTS)[number];

export const TAGS = ["commute", "race", "workout", "long"] as const;
export type Tag = (typeof TAGS)[number];

export type Position = [longitude: number, latitude: number];

/** A circle on the ground. */
export interface Place {
  centre: Position;
  /** Metres. */
  radius: number;
}

/** What we show about one recorded outing. Independent of provider. */
export interface ActivitySummary {
  id: string;
  source: Source;
  /** Page for this activity on the source platform. */
  sourceUrl: string;
  name: string;
  sport: Sport;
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

/** An outing with its recorded path. Importers map onto this shape. */
export interface Activity extends ActivitySummary {
  geometry: Position[];
}

/** A path on the map, shared by every activity that followed much the same way. */
export interface Route {
  id: string;
  name: string;
  sport: Sport;
  geometry: Position[];
  activityIds: string[];
}

export interface RouteFilters {
  days: DayRange;
  /** Metres, inclusive. `null` means any distance. */
  distance: NumberRange | null;
  /** An activity matches if it has any of these. Empty means any. */
  tags: Tag[];
}

export type Units = "metric" | "imperial";
