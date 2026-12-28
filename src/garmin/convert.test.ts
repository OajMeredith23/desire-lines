import { toActivity, toSport, type GarminActivity } from "./convert";

const ride: GarminActivity = {
  activityId: 123,
  activityName: "Lunch ride",
  startTimeLocal: "2026-05-02 23:30:00",
  activityType: { typeKey: "road_biking" },
  distance: 30_123.4,
  duration: 4000,
  movingDuration: 3800.6,
  elevationGain: 210.2,
};
const line: [number, number][] = [
  [-3.2, 55.9],
  [-3.1, 55.95],
];

test("converts a Garmin activity, keeping its local start time", () => {
  expect(toActivity(ride, line)).toEqual({
    id: "garmin-123",
    source: "garmin",
    sourceUrl: "https://connect.garmin.com/app/activity/123",
    name: "Lunch ride",
    sport: "ride",
    startedAt: "2026-05-02T23:30:00",
    distance: 30_123.4,
    duration: 3800.6,
    elevationGain: 210.2,
    tags: [],
    geometry: line,
  });
});

test("fills gaps in what Garmin recorded", () => {
  const sparse: GarminActivity = {
    ...ride,
    activityName: null,
    distance: null,
    movingDuration: null,
    elevationGain: null,
  };
  expect(toActivity(sparse, line)).toMatchObject({
    name: "Ride",
    distance: 0,
    duration: 4000,
    elevationGain: 0,
  });
});

test("skips activities that cannot be drawn", () => {
  expect(toActivity(ride, [])).toBeNull();
  expect(toActivity(ride, line.slice(0, 1))).toBeNull();
  expect(
    toActivity({ ...ride, activityType: { typeKey: "virtual_ride" } }, line),
  ).toBeNull();
});

test.each([
  ["road_biking", "ride"],
  ["cycling", "ride"],
  ["gravel_cycling", "ride"],
  ["cyclocross", "ride"],
  ["mountain_biking", "ride"],
  ["trail_running", "run"],
  ["walking", "walk"],
  ["hiking", "hike"],
  ["kayaking_v2", "other"],
  ["virtual_ride", null],
  ["indoor_cycling", null],
  ["treadmill_running", null],
])("treats %s as %s", (type, sport) => {
  expect(toSport(type)).toBe(sport);
});
