import {
  compassPoint,
  formatRain,
  formatTimeLeft,
  isTooLateToday,
  todayAndTomorrow,
  type ForecastBlock,
  type ForecastDay,
} from "./forecast";

const at = (time: string) => Date.parse(`2026-06-${time}:00Z`);
const day = (date: string): ForecastDay => ({
  startsAt: at(`${date}T00:00`),
  sunrise: at(`${date}T04:30`),
  sunset: at(`${date}T21:50`),
  sunriseTime: "04:30",
  sunsetTime: "21:50",
  blocks: [],
});

test("finds today again after midnight passes", () => {
  const days = [day("10"), day("11"), day("12")];
  const before = todayAndTomorrow(days, at("10T23:59"));
  expect(before).toEqual({ today: days[0], tomorrow: days[1] });
  const after = todayAndTomorrow(days, at("11T00:00"));
  expect(after).toEqual({ today: days[1], tomorrow: days[2] });
});

test("it is too late with under an hour of daylight left", () => {
  expect(isTooLateToday(day("10"), at("10T20:50"))).toBe(false);
  expect(isTooLateToday(day("10"), at("10T20:51"))).toBe(true);
});

test.each([
  [200, "3 hours 20 minutes"],
  [61, "1 hour 1 minute"],
  [120, "2 hours"],
  [25.9, "25 minutes"],
  [0.5, "less than a minute"],
])("%d minutes is %s", (minutes, text) => {
  expect(formatTimeLeft(minutes * 60_000)).toBe(text);
});

test.each([
  [10, 0, "10%"],
  [60, 0.3, "60%, light"],
  [70, 2, "70%, moderate"],
  [90, 6, "90%, heavy"],
])("rain of %d%% and %d mm reads %s", (rainChance, rain, text) => {
  expect(formatRain({ rainChance, rain } as ForecastBlock)).toBe(text);
});

test("names the nearest of eight compass points", () => {
  expect([0, 22, 23, 270, 338, 360].map((d) => compassPoint(d).short)).toEqual([
    "N",
    "N",
    "NE",
    "W",
    "N",
    "N",
  ]);
});
