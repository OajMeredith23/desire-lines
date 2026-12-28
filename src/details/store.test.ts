/** @jest-environment node */
import { mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NO_DETAILS, type SavedDetails } from "@/domain/routeDetails";
import { createDetailsStore } from "./store";

const entry = (id: string): SavedDetails => ({ ...NO_DETAILS, rideIds: [id], note: id });
const add = (id: string) => (saved: SavedDetails[]) => [...saved, entry(id)];

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "desire-lines-"));
});
afterEach(() => rm(folder, { recursive: true }));

test("starts empty, then keeps what is saved in a private file", async () => {
  const store = createDetailsStore(folder);
  expect(await store.read()).toEqual([]);
  expect(await store.readFile()).toBeNull();
  await store.update(add("a"));
  expect(await createDetailsStore(folder).read()).toEqual([entry("a")]);
  expect((await stat(join(folder, "route-details.json"))).mode & 0o777).toBe(0o600);
});

test("a file from before routes had a surface is still read", async () => {
  const { surface, ...old } = entry("a");
  expect(surface).toBeNull();
  const save = (routes: object[]) =>
    writeFile(join(folder, "route-details.json"), JSON.stringify({ version: 1, routes }));
  await save([old]);
  expect(await createDetailsStore(folder).read()).toEqual([{ ...old, surface }]);
  await save([{ ...old, surface: "mud" }]);
  await expect(createDetailsStore(folder).read()).rejects.toThrow();
});

test("changes made at the same moment are all kept", async () => {
  await Promise.all(
    ["a", "b", "c"].map((id) => createDetailsStore(folder).update(add(id))),
  );
  expect(await createDetailsStore(folder).read()).toHaveLength(3);
});

test("keeps one backup a day for the last 30 days with changes", async () => {
  let day = 0;
  const store = createDetailsStore(
    folder,
    () => `2026-${day < 28 ? "01" : "02"}-${String((day % 28) + 1).padStart(2, "0")}`,
  );
  await writeFile(join(folder, "unrelated.txt"), "");
  for (; day < 32; day++) await store.update(add(`day ${day}`));
  day = 31;
  await store.update(add("later that day"));

  const names = (await readdir(join(folder, "backups"))).sort();
  expect(names).toHaveLength(30);
  expect(names[0]).toBe("route-details-2026-01-03.json");
  const newest = await readFile(join(folder, "backups", names[29]), "utf8");
  expect(newest).toContain("later that day");
});

test.each(["{", "null", "[]", '{"version":1,"routes":[{"note":"no rides"}]}'])(
  "refuses to read or overwrite a damaged file: %s",
  async (damaged) => {
    const file = join(folder, "route-details.json");
    await writeFile(file, damaged);
    const store = createDetailsStore(folder);
    await expect(store.read()).rejects.toThrow();
    await expect(store.update(add("a"))).rejects.toThrow();
    expect(await readFile(file, "utf8")).toBe(damaged);
  },
);
