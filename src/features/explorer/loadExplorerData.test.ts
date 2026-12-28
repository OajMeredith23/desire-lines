import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { loadExplorerData } from "./loadExplorerData";

const never = { lastImport: async () => null };

test("shows sample routes until something is imported", async () => {
  const data = await loadExplorerData({ ...never, readActivities: async () => null });
  expect(data.sample).toBe(true);
  expect(data.routes).toBe(fixtureRoutes);
});

test("groups imported activities and keeps the path of each", async () => {
  const [first] = fixtureActivities;
  const again = { ...first, id: "again" };
  const data = await loadExplorerData({
    ...never,
    readActivities: async () => [first, again],
  });
  expect(data.sample).toBe(false);
  expect(data.routes).toHaveLength(1);
  expect(data.routes[0].geometry).toEqual(first.geometry);
  expect(data.activities.map((a) => a.id)).toEqual([first.id, "again"]);
  expect(data.activities[1].geometry).toEqual(again.geometry);
});

test("an import with nothing outdoors is empty, not sample data", async () => {
  expect(await loadExplorerData({ ...never, readActivities: async () => [] })).toEqual({
    routes: [],
    activities: [],
    sample: false,
    lastSync: null,
  });
});

test("gives the time of the last import as a local time", async () => {
  const { lastSync } = await loadExplorerData({
    readActivities: async () => [],
    lastImport: async () => new Date(2026, 5, 8, 9, 4),
  });
  expect(lastSync).toBe("2026-06-08T09:04");
});
