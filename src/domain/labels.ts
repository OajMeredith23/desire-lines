import type { Source, Surface, Tag } from "./types";

export const TAG_LABELS: Record<Tag, string> = {
  commute: "Commute",
  race: "Race",
  workout: "Workout",
  long: "Long",
};

export const SURFACE_LABELS: Record<Surface, string> = {
  road: "Road",
  gravel: "Gravel",
};

export const SOURCE_LABELS: Record<Source, string> = {
  garmin: "Garmin Connect",
  strava: "Strava",
};

export function count(n: number, singular: string, plural = `${singular}s`): string {
  return `${n} ${n === 1 ? singular : plural}`;
}
