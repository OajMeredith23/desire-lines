import type { Source, Sport, Tag } from "./types";

export const SPORT_LABELS: Record<Sport, string> = {
  ride: "Ride",
  run: "Run",
  walk: "Walk",
  hike: "Hike",
  other: "Other",
};

export const TAG_LABELS: Record<Tag, string> = {
  commute: "Commute",
  race: "Race",
  workout: "Workout",
  long: "Long",
};

export const SOURCE_LABELS: Record<Source, string> = {
  garmin: "Garmin Connect",
  strava: "Strava",
};

export function count(n: number, singular: string, plural = `${singular}s`): string {
  return `${n} ${n === 1 ? singular : plural}`;
}
