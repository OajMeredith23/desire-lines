import { NO_DETAILS } from "./routeDetails";
import {
  suggestRoutes,
  usualStart,
  type RideGoal,
  type SuggestOptions,
} from "./suggestRoutes";
import type { Activity, Position, Route, RouteDetails } from "./types";

const HOUR = 3600;
const twoHours: RideGoal = { measure: "time", amount: 2 * HOUR, orMore: false };

// Invented. At this latitude, 0.01 degrees is about 1.1 km north or 0.6 km east.
const HOME: Position = [-3.2, 55.9];

interface Sketch {
  id: string;
  /** Riding time of each ride, in minutes. */
  minutes?: number[];
  km?: number;
  /** The day of the last ride. */
  last?: string;
  /** Degrees clockwise from north. Routes in different directions share no roads. */
  bearing?: number;
  start?: Position;
  details?: Partial<RouteDetails>;
}

function build(sketches: Sketch[]): [Route[], Activity[]] {
  const activities: Activity[] = [];
  const routes = sketches.map((sketch, index): Route => {
    const { id, minutes = [120], km = 40, last = "2026-05-01", start = HOME } = sketch;
    const angle = ((sketch.bearing ?? index * 25) * Math.PI) / 180;
    const geometry: Position[] = [
      start,
      [start[0] + 0.3 * Math.sin(angle), start[1] + 0.2 * Math.cos(angle)],
    ];
    const activityIds = minutes.map((ridden, i) => {
      activities.push({
        id: `${id}-${i}`,
        source: "garmin",
        sourceUrl: "",
        name: id,
        startedAt: i === 0 ? `${last}T09:00:00` : `2020-01-0${i}T09:00:00`,
        distance: km * 1000,
        duration: ridden * 60,
        elevationGain: 100 + i,
        tags: [],
        geometry,
      });
      return `${id}-${i}`;
    });
    const details = { ...NO_DETAILS, ...sketch.details };
    return { id, name: id, geometry, activityIds, details };
  });
  return [routes, activities];
}

/** The ids on each page. */
function pages(sketches: Sketch[], goal = twoHours, options?: SuggestOptions) {
  const ideas = suggestRoutes(...build(sketches), goal, options);
  return ideas.pages.map((page) => page.map(({ route }) => route.id));
}

/** The ids of those that match, in order, without the ones that fill gaps. */
function matching(sketches: Sketch[], goal = twoHours, options?: SuggestOptions) {
  const ideas = suggestRoutes(...build(sketches), goal, options);
  const ids = ideas.pages
    .flat()
    .filter(({ misses }) => !misses)
    .map(({ route }) => route.id);
  expect(ideas.matching).toBe(ids.length);
  return ids;
}

test("a route matches within 15% of the time, limits included", () => {
  const sketches = [101, 102, 138, 139].map((m) => ({ id: `${m}`, minutes: [m] }));
  expect(matching(sketches)).toEqual(["102", "138"]);
});

test("a route matches within 15% of the distance, limits included", () => {
  const goal: RideGoal = { measure: "distance", amount: 100_000, orMore: false };
  const sketches = [84.9, 85, 115, 115.1].map((km) => ({ id: `${km}`, km }));
  expect(matching(sketches, goal)).toEqual(["85", "115"]);
});

test("the biggest choice has no upper limit", () => {
  const sketches = [200, 210, 600].map((m) => ({ id: `${m}`, minutes: [m] }));
  const goal: RideGoal = { measure: "time", amount: 4 * HOUR, orMore: true };
  expect(matching(sketches, goal)).toEqual(["210", "600"]);
});

test("the usual figures are medians, so one slow day does not count", () => {
  const [[idea]] = suggestRoutes(
    ...build([{ id: "a", minutes: [118, 300, 122], last: "2026-05-03" }]),
    twoHours,
  ).pages;
  expect(idea).toMatchObject({
    duration: 122 * 60,
    distance: 40_000,
    elevationGain: 101,
    lastRidden: "2026-05-03T09:00:00",
    times: 3,
  });
  const [[even]] = suggestRoutes(
    ...build([{ id: "a", minutes: [110, 120] }]),
    twoHours,
  ).pages;
  expect(even.duration).toBe(115 * 60);
});

test("favourites come first, then the rest, each longest ago first", () => {
  const favourite = { favourite: true };
  expect(
    matching([
      { id: "recent", last: "2026-06-01" },
      { id: "favourite recent", last: "2026-06-02", details: favourite },
      { id: "old", last: "2024-06-01" },
      { id: "favourite old", last: "2025-06-02", details: favourite },
    ]),
  ).toEqual(["favourite old", "favourite recent", "old", "recent"]);
});

test("hidden routes are never suggested, even to fill a gap", () => {
  const hidden = { hidden: true };
  expect(
    pages([
      { id: "shown" },
      { id: "hidden", details: hidden },
      { id: "hidden and short", minutes: [90], details: hidden },
    ]),
  ).toEqual([["shown"]]);
});

test("can offer only one surface, even to fill a gap, and unmarked routes count as road", () => {
  const gravel = { surface: "gravel" } as const;
  const sketches = [
    { id: "unmarked" },
    { id: "road", minutes: [60], details: { surface: "road" } as const },
    { id: "gravel", details: gravel },
    { id: "short gravel", minutes: [60], details: gravel },
  ];
  expect(pages(sketches, twoHours, { surface: "gravel" })).toEqual([
    ["gravel", "short gravel"],
  ]);
  expect(pages(sketches, twoHours, { surface: "road" })).toEqual([["unmarked", "road"]]);
  expect(matching(sketches)).toEqual(["unmarked", "gravel"]);
});

describe("distance from the usual start", () => {
  const sketches: Sketch[] = [
    { id: "home", minutes: [120, 120, 120] },
    { id: "4 km away", start: [HOME[0], HOME[1] + 0.036] },
    { id: "6 km away", start: [HOME[0], HOME[1] + 0.054] },
    { id: "holiday", start: [2.1, 41.4] },
  ];

  test("leaves out routes that start more than 5 km away", () => {
    expect(pages(sketches).flat().sort()).toEqual(["4 km away", "home"]);
  });

  test("can include them", () => {
    expect(pages(sketches, twoHours, { furtherAway: true }).flat()).toHaveLength(4);
  });

  test("the usual start is where most rides begin, not their average", () => {
    const [, activities] = build(sketches);
    expect(usualStart(activities)).toEqual(HOME);
    expect(usualStart([])).toBeUndefined();
  });

  test("a route counts if any of its rides began nearby", () => {
    const [routes, activities] = build([
      { id: "home", minutes: [120, 120, 120] },
      { id: "both ways", minutes: [120, 120], start: [HOME[0], HOME[1] + 0.2] },
    ]);
    const reversed = activities.at(-1)!;
    reversed.geometry = [HOME, routes[1].geometry[0]];
    expect(suggestRoutes(routes, activities, twoHours).matching).toBe(2);
  });
});

describe("variety", () => {
  test("routes that share most of their roads are not shown together", () => {
    expect(
      pages([
        { id: "ridden often", bearing: 0, minutes: [120, 120], last: "2026-06-01" },
        { id: "ridden once", bearing: 0, last: "2024-06-01" },
        { id: "east", bearing: 90 },
        { id: "south", bearing: 180 },
      ]),
    ).toEqual([["east", "south", "ridden often"], ["ridden once"]]);
  });

  test("a favourite is chosen over one ridden more often", () => {
    const [first] = pages([
      { id: "ridden often", bearing: 0, minutes: [120, 120, 120] },
      { id: "favourite", bearing: 0, details: { favourite: true } },
    ]);
    expect(first).toEqual(["favourite"]);
  });

  test("a gap is not filled with a route like one already there", () => {
    expect(
      pages([
        { id: "match", bearing: 0 },
        { id: "same roads", bearing: 0, minutes: [95] },
        { id: "other roads", bearing: 90, minutes: [80] },
      ]),
    ).toEqual([["match", "other roads"]]);
  });
});

test("gaps are filled with the nearest, marked as shorter or longer", () => {
  const { pages, matching } = suggestRoutes(
    ...build([
      { id: "far too long", minutes: [400] },
      { id: "longer", minutes: [160] },
      { id: "shorter", minutes: [90] },
      { id: "match" },
    ]),
    twoHours,
  );
  expect(matching).toBe(1);
  expect(pages.map((page) => page.map((i) => [i.route.id, i.misses]))).toEqual([
    [
      ["match", undefined],
      ["shorter", "under"],
      ["longer", "over"],
    ],
  ]);
});

test("offers the nearest when nothing matches, and nothing when there are no routes", () => {
  expect(pages([{ id: "short", minutes: [30] }])).toEqual([["short"]]);
  expect(pages([])).toEqual([]);
});

test("every match appears once, and nothing used to fill a gap is repeated", () => {
  const sketches = [
    ...Array.from({ length: 7 }, (_, i) => ({ id: `match ${i}` })),
    ...Array.from({ length: 4 }, (_, i) => ({ id: `short ${i}`, minutes: [60 - i] })),
  ];
  const all = pages(sketches);
  expect(all.map((page) => page.length)).toEqual([3, 3, 3]);
  expect(new Set(all.flat()).size).toBe(9);
  expect(all.flat().filter((id) => id.startsWith("match"))).toHaveLength(7);
});
