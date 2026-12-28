import { formatDistance, formatDuration, formatElevation } from "./format";

test.each([
  [0, "0.0 km"],
  [5230, "5.2 km"],
  [99_949, "99.9 km"],
  [99_960, "100 km"],
  [142_600, "143 km"],
])("formats %d metres as %s", (metres, expected) => {
  expect(formatDistance(metres)).toBe(expected);
});

test("formats distance and elevation in imperial units", () => {
  expect(formatDistance(16_093.44, "imperial")).toBe("10.0 mi");
  expect(formatElevation(100, "imperial")).toBe("328 ft");
});

test("formats elevation with a thousands separator", () => {
  expect(formatElevation(1234.4)).toBe("1,234 m");
});

test.each([
  [59, "1m"],
  [1500, "25m"],
  [3600, "1h 0m"],
  [7199, "2h 0m"],
  [5000, "1h 23m"],
])("formats %d seconds as %s", (seconds, expected) => {
  expect(formatDuration(seconds)).toBe(expected);
});
