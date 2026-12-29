import type { Forecast, ForecastBlock } from "@/domain/forecast";

/** Midday on the first of three invented days. */
export const FORECAST_NOON = Date.parse("2026-03-10T12:00:00Z");
const DAY = 86_400_000;
const HOUR = 3_600_000;

const weather: Omit<ForecastBlock, "to" | "endsAt">[] = [
  {
    from: 6,
    sky: "clear",
    rainChance: 5,
    rain: 0,
    feelsLike: 2,
    wind: 9,
    gusts: 18,
    windFrom: 200,
  },
  {
    from: 9,
    sky: "partly cloudy",
    rainChance: 10,
    rain: 0,
    feelsLike: 4,
    wind: 12,
    gusts: 24,
    windFrom: 270,
  },
  {
    from: 12,
    sky: "drizzle",
    rainChance: 60,
    rain: 0.3,
    feelsLike: 6,
    wind: 18,
    gusts: 35,
    windFrom: 265,
  },
  {
    from: 15,
    sky: "heavy rain",
    rainChance: 80,
    rain: 5,
    feelsLike: 3,
    wind: 25,
    gusts: 45,
    windFrom: 225,
  },
];

export const fixtureForecast: Forecast = [0, 1, 2].map((day) => {
  const startsAt = FORECAST_NOON - DAY / 2 + day * DAY;
  return {
    startsAt,
    sunrise: startsAt + 6.5 * HOUR,
    sunset: startsAt + 18 * HOUR,
    sunriseTime: "06:30",
    sunsetTime: "18:00",
    blocks: weather.map((block) => ({
      ...block,
      feelsLike: block.feelsLike - 5 * day,
      to: block.from + 3,
      endsAt: startsAt + (block.from + 3) * HOUR,
    })),
  };
});
