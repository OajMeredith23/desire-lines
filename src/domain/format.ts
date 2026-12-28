import type { Units } from "./types";

const METRES_PER_MILE = 1609.344;
const FEET_PER_METRE = 3.28084;

// A fixed locale, so the server and the browser always render the same text.
const LOCALE = "en-GB";
const wholeNumber = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });

/** One decimal place below 100, none above. */
export function formatDistance(metres: number, units: Units = "metric"): string {
  const [value, unit] =
    units === "metric" ? [metres / 1000, "km"] : [metres / METRES_PER_MILE, "mi"];
  const oneDecimal = value.toFixed(1);
  return `${Number(oneDecimal) < 100 ? oneDecimal : wholeNumber.format(value)} ${unit}`;
}

export function formatElevation(metres: number, units: Units = "metric"): string {
  return units === "metric"
    ? `${wholeNumber.format(metres)} m`
    : `${wholeNumber.format(metres * FEET_PER_METRE)} ft`;
}

export function formatDuration(seconds: number): string {
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}
