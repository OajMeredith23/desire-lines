/** What the sky does, from what matters least on a ride to what matters most. */
export const SKIES = [
  "clear",
  "partly cloudy",
  "cloudy",
  "fog",
  "drizzle",
  "rain",
  "heavy rain",
  "snow",
  "freezing rain",
  "thunderstorms",
] as const;
export type Sky = (typeof SKIES)[number];

/** The weather during about three hours of a day. */
export interface ForecastBlock {
  /** Local hours, such as 9 and 12. */
  from: number;
  to: number;
  /** Milliseconds since 1970, like every moment here. */
  endsAt: number;
  /** The worst in any hour. */
  sky: Sky;
  /** Highest chance in any hour, as a percentage. */
  rainChance: number;
  /** Millimetres in the wettest hour. */
  rain: number;
  /** Degrees Celsius. */
  feelsLike: number;
  /** Kilometres an hour. */
  wind: number;
  gusts: number;
  /** Degrees clockwise from north that the wind comes from. */
  windFrom: number;
}

export interface ForecastDay {
  startsAt: number;
  sunrise: number;
  sunset: number;
  /** Local wall-clock times, such as "08:05". */
  sunriseTime: string;
  sunsetTime: string;
  /** Only those with daylight. */
  blocks: ForecastBlock[];
}

/** Today and the days after. The first can be yesterday, if made before midnight. */
export type Forecast = ForecastDay[];

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export function todayAndTomorrow(forecast: Forecast, now: number) {
  const index = forecast.findLastIndex((day) => day.startsAt <= now);
  return { today: forecast[index], tomorrow: forecast[index + 1] };
}

/** With under an hour of daylight left, the next ride is tomorrow's. */
export function isTooLateToday(today: ForecastDay, now: number): boolean {
  return today.sunset - now < HOUR;
}

/** For example "3 hours 20 minutes". */
export function formatTimeLeft(milliseconds: number): string {
  const total = Math.floor(milliseconds / MINUTE);
  if (total < 1) return "less than a minute";
  const [hours, minutes] = [Math.floor(total / 60), total % 60];
  const parts = [
    hours > 0 && `${hours} ${hours === 1 ? "hour" : "hours"}`,
    minutes > 0 && `${minutes} ${minutes === 1 ? "minute" : "minutes"}`,
  ];
  return parts.filter(Boolean).join(" ");
}

/** For example "60%, light". The strengths are those the Met Office uses. */
export function formatRain({ rainChance, rain }: ForecastBlock): string {
  const chance = `${Math.round(rainChance)}%`;
  if (rain < 0.1) return chance;
  return `${chance}, ${rain < 0.5 ? "light" : rain <= 4 ? "moderate" : "heavy"}`;
}

const POINTS = [
  { short: "N", name: "north" },
  { short: "NE", name: "north-east" },
  { short: "E", name: "east" },
  { short: "SE", name: "south-east" },
  { short: "S", name: "south" },
  { short: "SW", name: "south-west" },
  { short: "W", name: "west" },
  { short: "NW", name: "north-west" },
] as const;

export function compassPoint(degrees: number): (typeof POINTS)[number] {
  return POINTS[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}
