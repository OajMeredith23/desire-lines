/** @jest-environment node */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Activity, Position } from "@/domain/types";
import { createGarminStore } from "@/garmin/store";
import { fitFile } from "@/garmin/testFiles";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { NO_DETAILS } from "@/domain/routeDetails";
import { loadGpx } from "./loadGpx";

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "desire-lines-"));
});
afterEach(() => rm(folder, { recursive: true }));

const line: Position[] = [
  [-3.2, 55.9],
  [-3.1, 55.95],
];
const ride = (id: number): Activity => ({
  ...fixtureActivities[0],
  id: `garmin-${id}`,
  name: `Invented ride ${id}`,
  startedAt: `2026-06-0${id}T08:00:00`,
  geometry: line,
});
const details = (name: string) => ({
  read: async () => [{ ...NO_DETAILS, name, rideIds: ["garmin-1"] }],
});

test("uses every point of the most recent recording, and the name the user gave", async () => {
  const store = createGarminStore(folder);
  await store.writeActivities([ride(1), ride(2)]);
  await store.writeFit(1, fitFile([line[0], line[1]]));
  // The middle point is on the line, so the map leaves it out.
  await store.writeFit(
    2,
    fitFile([
      [...line[0], 40],
      [-3.15, 55.925, 90],
      [...line[1], 60],
    ]),
  );

  const file = await loadGpx("route-garmin-1", store, details("Mine"));
  expect(file?.name).toBe("Mine");
  expect(file?.gpx.match(/<trkpt /g)).toHaveLength(3);
  expect(file?.gpx).toContain("<ele>90.0</ele>");
  // The recording has times, which say when the user was out.
  expect(file?.gpx).not.toMatch(/time|2026|08:00/i);
});

test("finds nothing for an unknown route, a missing recording or a sample", async () => {
  const store = createGarminStore(folder);
  expect(await loadGpx(fixtureRoutes[0].id, store, details(""))).toBeNull();
  await store.writeActivities([ride(1)]);
  expect(await loadGpx("../../etc/passwd", store, details(""))).toBeNull();
  expect(await loadGpx("route-garmin-1", store, details(""))).toBeNull();
});
