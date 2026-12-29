import { SKIES, type Forecast, type ForecastBlock, type Sky } from "@/domain/forecast";
import type { Position } from "@/domain/types";

const BASE_URL = "https://api.open-meteo.com";
const BLOCK_HOURS = 3;
const HOUR = 3_600_000;
/** Less daylight than this is not worth a block. */
const LEAST_DAYLIGHT = HOUR / 2;

/** Every value describes the hour before its time, or that moment. Times are in seconds. */
interface Reply {
  timezone: string;
  hourly: {
    time: number[];
    weather_code: (number | null)[];
    precipitation_probability: (number | null)[];
    precipitation: (number | null)[];
    apparent_temperature: (number | null)[];
    wind_speed_10m: (number | null)[];
    wind_gusts_10m: (number | null)[];
    wind_direction_10m: (number | null)[];
  };
  daily: { time: number[]; sunrise: number[]; sunset: number[] };
}

/**
 * One decimal place, up to about 7 km away in the UK. The usual start is often the user's
 * home, so nothing more exact may leave this computer.
 */
export function roughly([lng, lat]: Position): Position {
  return [Number(lng.toFixed(1)), Number(lat.toFixed(1))];
}

/** Asks Open-Meteo, which needs no key. Rounds the place before sending it. */
export async function fetchForecast(
  place: Position,
  send: typeof fetch = fetch,
  baseUrl = process.env.WEATHER_API_URL || BASE_URL,
): Promise<Forecast> {
  const [longitude, latitude] = roughly(place);
  const query = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly:
      "weather_code,precipitation_probability,precipitation,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m",
    daily: "sunrise,sunset",
    timezone: "auto",
    timeformat: "unixtime",
    // One to spare, for when midnight passes while the forecast is still in use.
    forecast_days: "3",
  });
  const response = await send(`${baseUrl}/v1/forecast?${query}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
  return toForecast(await response.json());
}

export function toForecast({ timezone, hourly, daily }: Reply): Forecast {
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const timeOf = (moment: number) => clock.format(moment);

  const hours = hourly.time.flatMap((seconds, i) => {
    const values = {
      code: hourly.weather_code[i],
      rainChance: hourly.precipitation_probability[i],
      rain: hourly.precipitation[i],
      feelsLike: hourly.apparent_temperature[i],
      wind: hourly.wind_speed_10m[i],
      gusts: hourly.wind_gusts_10m[i],
      windFrom: hourly.wind_direction_10m[i],
    };
    // The far end of a forecast can have gaps.
    if (Object.values(values).some((value) => typeof value !== "number")) return [];
    const endsAt = seconds * 1000;
    return [{ ...(values as Record<keyof typeof values, number>), endsAt }];
  });

  return daily.time.map((seconds, i) => {
    const startsAt = seconds * 1000;
    const nextDay = (daily.time[i + 1] ?? Infinity) * 1000;
    const [sunrise, sunset] = [daily.sunrise[i] * 1000, daily.sunset[i] * 1000];

    const blocks = new Map<number, typeof hours>();
    for (const hour of hours) {
      const begins = hour.endsAt - HOUR;
      if (begins < startsAt || begins >= nextDay) continue;
      const from = Math.floor(parseInt(timeOf(begins)) / BLOCK_HOURS) * BLOCK_HOURS;
      blocks.set(from, [...(blocks.get(from) ?? []), hour]);
    }
    return {
      startsAt,
      sunrise,
      sunset,
      sunriseTime: timeOf(sunrise),
      sunsetTime: timeOf(sunset),
      blocks: [...blocks].flatMap(([from, during]) => {
        const begins = during[0].endsAt - HOUR;
        const endsAt = during[during.length - 1].endsAt;
        const daylight = Math.min(endsAt, sunset) - Math.max(begins, sunrise);
        return daylight < LEAST_DAYLIGHT ? [] : [summarise(from, endsAt, during)];
      }),
    };
  });
}

function summarise(
  from: number,
  endsAt: number,
  hours: (Omit<ForecastBlock, "from" | "to" | "sky"> & { code: number })[],
): ForecastBlock {
  const mean = (value: (hour: (typeof hours)[number]) => number) =>
    hours.reduce((sum, hour) => sum + value(hour), 0) / hours.length;
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  // Averaged as arrows, since halfway between 350° and 10° is north, not south.
  const east = mean((hour) => hour.wind * Math.sin(radians(hour.windFrom)));
  const north = mean((hour) => hour.wind * Math.cos(radians(hour.windFrom)));
  return {
    from,
    to: from + BLOCK_HOURS,
    endsAt,
    sky: worst(hours.map((hour) => skyOf(hour.code))),
    rainChance: Math.max(...hours.map((hour) => hour.rainChance)),
    rain: Math.max(...hours.map((hour) => hour.rain)),
    feelsLike: mean((hour) => hour.feelsLike),
    wind: mean((hour) => hour.wind),
    gusts: Math.max(...hours.map((hour) => hour.gusts)),
    windFrom: ((Math.atan2(east, north) * 180) / Math.PI + 360) % 360,
  };
}

const worst = (skies: Sky[]) =>
  skies.reduce((a, b) => (SKIES.indexOf(b) > SKIES.indexOf(a) ? b : a));

/** From the World Meteorological Organization's codes, which Open-Meteo uses. */
function skyOf(code: number): Sky {
  if (code >= 95) return "thunderstorms";
  if ([56, 57, 66, 67].includes(code)) return "freezing rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code === 65 || code === 82) return "heavy rain";
  if (code >= 61) return "rain";
  if (code >= 51) return "drizzle";
  if (code >= 45) return "fog";
  if (code === 3) return "cloudy";
  return code === 2 ? "partly cloudy" : "clear";
}
