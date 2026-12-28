import { groupRoutes } from "@/domain/groupRoutes";
import { NO_DETAILS } from "@/domain/routeDetails";
import type { Activity } from "@/domain/types";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { loadExplorerData } from "./loadExplorerData";

const never = { lastImport: async () => null };
const imported = (...activities: Activity[]) => ({
  readRoutes: async () => ({ activities, routes: groupRoutes(activities) }),
});
const noDetails = { read: async () => [] };

test("shows sample routes until something is imported", async () => {
  const data = await loadExplorerData(
    { ...never, readRoutes: async () => null },
    noDetails,
  );
  expect(data.sample).toBe(true);
  expect(data.routes).toBe(fixtureRoutes);
});

test("groups imported activities and keeps the path of each", async () => {
  const [first] = fixtureActivities;
  const again = { ...first, id: "again" };
  const data = await loadExplorerData({ ...never, ...imported(first, again) }, noDetails);
  expect(data.sample).toBe(false);
  expect(data.routes).toHaveLength(1);
  expect(data.routes[0].geometry).toEqual(first.geometry);
  expect(data.activities.map((a) => a.id)).toEqual([first.id, "again"]);
  expect(data.activities[1].geometry).toEqual(again.geometry);
});

test("an import with no rides is empty, not sample data", async () => {
  expect(await loadExplorerData({ ...never, ...imported() }, noDetails)).toEqual({
    routes: [],
    activities: [],
    sample: false,
    lastSync: null,
    canSaveDetails: true,
    detailsDamaged: false,
  });
});

test("gives the time of the last import as a local time", async () => {
  const { lastSync } = await loadExplorerData(
    {
      ...imported(),
      lastImport: async () => new Date(2026, 5, 8, 9, 4),
    },
    noDetails,
  );
  expect(lastSync).toBe("2026-06-08T09:04");
});

test("adds saved details, and still loads when they are damaged", async () => {
  const [first] = fixtureActivities;
  const store = { ...never, ...imported(first) };
  const entry = { ...NO_DETAILS, rideIds: [first.id], name: "Mine" };
  const good = await loadExplorerData(store, { read: async () => [entry] });
  expect(good.routes[0].name).toBe("Mine");

  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const damaged = await loadExplorerData(store, {
    read: () => Promise.reject(new Error("damaged")),
  });
  expect(damaged).toMatchObject({ canSaveDetails: false, detailsDamaged: true });
  expect(damaged.routes).toHaveLength(1);
  log.mockRestore();
});
