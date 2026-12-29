/** @jest-environment node */
import { fetchForecast, toForecast } from "./openMeteo";

const seconds = (time: string) => Date.parse(time) / 1000;

/** Three invented days in one zone. Rain falls between 13:00 and 14:00 UTC on the first. */
function reply(timezone: string, midnight: string, sun: [string, string]) {
  const start = seconds(midnight);
  const time = Array.from({ length: 72 }, (_, i) => start + i * 3600);
  const wet = seconds("2026-06-10T14:00Z");
  const each = (value: (t: number, i: number) => number) => time.map(value);
  const days = [0, 1, 2].map((day) => day * 86_400);
  return {
    timezone,
    hourly: {
      time,
      weather_code: each((t) => (t === wet ? 63 : 2)),
      precipitation_probability: each((t) => (t === wet ? 80 : 10)),
      precipitation: each((t) => (t === wet ? 1.2 : 0)),
      apparent_temperature: each((_, i) => i % 24),
      wind_speed_10m: each(() => 20),
      wind_gusts_10m: each((t) => (t === wet ? 45 : 30)),
      wind_direction_10m: each((_, i) => (i % 2 ? 350 : 10)),
    },
    daily: {
      time: days.map((day) => start + day),
      sunrise: days.map((day) => seconds(sun[0]) + day),
      sunset: days.map((day) => seconds(sun[1]) + day),
    },
  };
}
const summer = () =>
  reply("Europe/London", "2026-06-09T23:00Z", ["2026-06-10T03:30Z", "2026-06-10T20:55Z"]);

test("groups hours into local blocks that have daylight", () => {
  const [today, tomorrow] = toForecast(summer());
  expect([today.sunriseTime, today.sunsetTime]).toEqual(["04:30", "21:55"]);
  expect(today.blocks.map(({ from, to }) => `${from}-${to}`)).toEqual([
    "3-6",
    "6-9",
    "9-12",
    "12-15",
    "15-18",
    "18-21",
    "21-24",
  ]);
  expect(tomorrow.blocks).toHaveLength(7);

  // The wet hour is 14:00 to 15:00 on the clock, as London is an hour ahead of UTC.
  const wet = today.blocks.filter(({ rain }) => rain > 0);
  expect(wet).toHaveLength(1);
  expect(wet[0]).toMatchObject({
    from: 12,
    sky: "rain",
    rainChance: 80,
    rain: 1.2,
    gusts: 45,
  });
  expect(wet[0].endsAt).toBe(Date.parse("2026-06-10T14:00Z"));
  // Values at 13:00, 14:00 and 15:00.
  expect(wet[0].feelsLike).toBe(14);
  // Winds from either side of north make a north wind, not a south one.
  expect(Math.min(wet[0].windFrom, 360 - wet[0].windFrom)).toBeLessThan(10);
});

test("ice counts for more than heavier rain, and a clear hour does not hide either", () => {
  const icy = summer();
  // The three hours of the block from 9 to 12.
  icy.hourly.weather_code.splice(10, 3, 0, 66, 65);
  const sky = (from: number) =>
    toForecast(icy)[0].blocks.find((block) => block.from === from)?.sky;
  expect(sky(9)).toBe("freezing rain");
  expect(sky(6)).toBe("partly cloudy");
});

test("leaves out blocks with hardly any daylight, and hours with gaps", () => {
  const winter = reply("Europe/London", "2026-06-10T00:00Z", [
    "2026-06-10T08:05Z",
    "2026-06-10T15:20Z",
  ]);
  const [today] = toForecast({ ...winter, timezone: "UTC" });
  // Light from 08:05 fills most of an hour of the first. The last has 20 minutes.
  expect(today.blocks.map(({ from }) => from)).toEqual([6, 9, 12]);

  const gap = { ...winter, timezone: "UTC" };
  const wind = gap.hourly.wind_speed_10m as (number | null)[];
  wind.fill(null, 10, 13);
  expect(toForecast(gap)[0].blocks.map(({ from }) => from)).toEqual([6, 12]);
});

test("sends only a rounded place", async () => {
  const send = jest.fn<Promise<Response>, [string | URL | Request]>(async () =>
    Response.json(summer()),
  );
  await fetchForecast([-3.18765, 55.95321], send, "http://weather.invalid");
  const url = new URL(String(send.mock.calls[0][0]));
  expect(url.searchParams.get("latitude")).toBe("56");
  expect(url.searchParams.get("longitude")).toBe("-3.2");
  expect(url.href).not.toMatch(/18765|95321/);
});

test("reports a refusal without saying where it asked about", async () => {
  const send = async () => new Response("no", { status: 429 });
  await expect(
    fetchForecast([-3.2, 55.9], send, "http://weather.invalid"),
  ).rejects.toThrow(/^Open-Meteo answered 429$/);
});
