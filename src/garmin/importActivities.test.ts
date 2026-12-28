/** @jest-environment node */
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GarminError, type GarminClient } from "./client";
import type { GarminActivity } from "./convert";
import { importActivities } from "./importActivities";
import { createGarminStore } from "./store";
import { fitFile } from "./testFiles";

const line = fitFile([
  [-3.2, 55.9],
  [-3.1, 55.95],
]);

const activity = (activityId: number, typeKey = "cycling"): GarminActivity => ({
  activityId,
  activityName: `Ride ${activityId}`,
  startTimeLocal: "2026-05-02 08:00:00",
  activityType: { typeKey },
  distance: 9000,
  duration: 1800,
});

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "desire-lines-"));
});
afterEach(() => rm(folder, { recursive: true }));

function setUp(list: GarminActivity[], download: GarminClient["downloadFit"]) {
  const client = {
    listActivities: async () => list,
    downloadFit: jest.fn(download),
  };
  return { client, store: createGarminStore(join(folder, "garmin")) };
}

test("imports bike rides and fetches nothing for the others", async () => {
  const { client, store } = setUp(
    [activity(1), activity(2, "virtual_ride"), activity(3, "running")],
    async () => line,
  );
  expect(await importActivities(client, store)).toEqual({
    imported: 1,
    withHeight: 0,
    downloaded: 1,
    notRides: 2,
    withoutGps: 0,
    failed: 0,
  });
  expect(client.downloadFit.mock.calls).toEqual([[1]]);
  expect(await store.readActivities()).toMatchObject([
    {
      id: "garmin-1",
      name: "Ride 1",
      geometry: [
        [-3.2, 55.9],
        [-3.1, 55.95],
      ],
    },
  ]);
});

test("a second import fetches only what is new and drops what Garmin deleted", async () => {
  const first = setUp([activity(1), activity(2)], async () => line);
  await importActivities(first.client, first.store);
  const second = setUp([activity(3), activity(2)], async () => line);
  const result = await importActivities(second.client, second.store);
  expect(result).toMatchObject({ imported: 2, downloaded: 1 });
  expect((await second.store.readActivities())?.map((a) => a.id)).toEqual([
    "garmin-3",
    "garmin-2",
  ]);
});

test("rides already imported gain heights without downloading again", async () => {
  const hilly = fitFile([
    [-3.2, 55.9, 40],
    [-3.15, 55.92, 180],
    [-3.1, 55.95, 60],
  ]);
  const { client, store } = setUp([activity(1), activity(2)], async (id) =>
    id === 1 ? hilly : line,
  );
  await importActivities(client, store);
  // As an earlier version left it.
  const [ride] = (await store.readActivities())!;
  await store.writeActivities([{ ...ride, profile: undefined }]);

  const result = await importActivities(client, store);
  expect(result).toMatchObject({ imported: 2, withHeight: 1, downloaded: 0 });
  const [first, second] = (await store.readActivities())!;
  expect(first.profile?.map(([, height]) => height)).toEqual([40, 180, 60]);
  expect(second.profile).toBeUndefined();
});

test("stops early when Garmin refuses, keeping what it has", async () => {
  const before = setUp([activity(3)], async () => line);
  await importActivities(before.client, before.store);
  const { client, store } = setUp([activity(1), activity(2), activity(3)], async () => {
    throw new GarminError("Garmin is limiting requests. Try again later.", 429);
  });
  const result = await importActivities(client, store);
  expect(result).toMatchObject({
    imported: 1,
    stoppedBecause: "Garmin is limiting requests. Try again later.",
  });
  expect(client.downloadFit).toHaveBeenCalledTimes(1);
});

test("one bad file does not stop the rest", async () => {
  const files: Record<number, () => Buffer | null> = {
    1: () => Buffer.from("damaged"),
    2: () => {
      throw new GarminError("Garmin answered with error 404.", 404);
    },
    3: () => null,
    4: () => fitFile([null, null]),
    5: () => line,
  };
  const { client, store } = setUp(
    [1, 2, 3, 4, 5].map((id) => activity(id)),
    async (id) => files[id](),
  );
  expect(await importActivities(client, store)).toMatchObject({
    imported: 1,
    failed: 2,
    withoutGps: 2,
  });
});

test("a damaged download is fetched again next time", async () => {
  const damaged = setUp([activity(1)], async () => line.subarray(0, line.length - 10));
  expect(await importActivities(damaged.client, damaged.store)).toMatchObject({
    imported: 0,
    failed: 1,
  });
  const { client, store } = setUp([activity(1)], async () => line);
  expect(await importActivities(client, store)).toMatchObject({
    imported: 1,
    downloaded: 1,
  });
});

test("does not touch saved activities when the list cannot be read", async () => {
  const { client, store } = setUp([activity(1)], async () => line);
  await importActivities(client, store);
  const listActivities = async () => {
    throw new GarminError("Could not reach Garmin. Check your connection.");
  };
  await expect(importActivities({ ...client, listActivities }, store)).rejects.toThrow();
  expect(await store.readActivities()).toHaveLength(1);
});

test("files are private to the user, with none left half written", async () => {
  const { client, store } = setUp([activity(1)], async () => line);
  await importActivities(client, store);
  expect((await stat(join(folder, "garmin"))).mode & 0o777).toBe(0o700);
  expect((await stat(join(folder, "garmin/activities.json"))).mode & 0o777).toBe(0o600);
  expect(await readdir(join(folder, "garmin/files"))).toEqual(["1.fit"]);
});

test("leaves out other sports saved by earlier imports, but keeps their files", async () => {
  const { client, store } = setUp(
    [activity(1), activity(2, "running")],
    async () => line,
  );
  await importActivities(client, store);
  const [ride] = (await store.readActivities())!;
  const saved = [
    { ...ride, sport: "ride" },
    { ...ride, id: "garmin-2", sport: "run" },
  ];
  await store.writeActivities(saved);
  await store.writeFit(2, line);

  expect((await store.readActivities())?.map(({ id }) => id)).toEqual(["garmin-1"]);
  await importActivities(client, store);
  expect(await store.readFit(2)).toEqual(line);
});
