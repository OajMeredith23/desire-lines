/** @jest-environment node */
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fixtureActivities } from "@/fixtures/routes";
import { createGarminStore } from "./store";

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "desire-lines-"));
});
afterEach(() => rm(folder, { recursive: true }));

const [first, second] = [fixtureActivities[0], fixtureActivities.at(-1)!];

test("works out the routes once for each import", async () => {
  expect(await createGarminStore(folder).readRoutes()).toBeNull();
  await createGarminStore(folder).writeActivities([first]);
  const before = await createGarminStore(folder).readRoutes();
  expect(before?.routes).toHaveLength(1);
  expect(await createGarminStore(folder).readRoutes()).toBe(before);

  await createGarminStore(folder).writeActivities([first, second]);
  const after = await createGarminStore(folder).readRoutes();
  expect(after?.activities).toHaveLength(2);
  expect(after?.routes).toHaveLength(2);
});

test("heights are kept on routes only, as rides do not show them", async () => {
  const store = createGarminStore(folder);
  const profile: [number, number][] = [
    [0, 40],
    [9000, 180],
  ];
  await store.writeActivities([{ ...first, profile }]);
  const result = await store.readRoutes();
  expect(result?.routes[0].profile).toEqual(profile);
  expect(result?.activities[0].profile).toBeUndefined();
});

test("tries again after a file that could not be read", async () => {
  const store = createGarminStore(folder);
  await writeFile(join(folder, "activities.json"), "{ damaged");
  await expect(store.readRoutes()).rejects.toThrow();
  await store.writeActivities([first]);
  expect((await store.readRoutes())?.routes).toHaveLength(1);
});
