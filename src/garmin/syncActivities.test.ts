/** @jest-environment node */
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GarminError, type GarminClient } from "./client";
import type { GarminActivity } from "./convert";
import { createGarminStore, type GarminStore } from "./store";
import { syncActivities } from "./syncActivities";
import { fitFile } from "./testFiles";

const line = fitFile([
  [-3.2, 55.9],
  [-3.1, 55.95],
]);

let folder: string;
let store: GarminStore;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "desire-lines-"));
  store = createGarminStore(folder);
});
afterEach(() => rm(folder, { recursive: true }));

const account = (
  ids: number[],
  downloadFit: GarminClient["downloadFit"] = async () => line,
): GarminClient => ({
  listActivities: async () =>
    ids.map((activityId): GarminActivity => ({
      activityId,
      startTimeLocal: "2026-05-02 08:00:00",
      activityType: { typeKey: "cycling" },
    })),
  downloadFit,
});

test("counts only the activities that are new to the map", async () => {
  expect(await syncActivities(account([1, 2]), store)).toEqual({ added: 2 });
  expect(await syncActivities(account([1, 2, 3]), store)).toEqual({ added: 1 });
  expect(await syncActivities(account([1, 2, 3]), store)).toEqual({ added: 0 });
});

test("reports an early stop and keeps what had arrived", async () => {
  const limited = account([1, 2], async (id) => {
    if (id === 2) throw new GarminError("Garmin is limiting requests.", 429);
    return line;
  });
  expect(await syncActivities(limited, store)).toEqual({
    added: 1,
    problem: "Stopped early. Garmin is limiting requests. Sync again to continue.",
  });
});

test("says when a recording could not be read", async () => {
  const damaged = account([1, 2], async (id) => (id === 2 ? Buffer.from("bad") : line));
  expect(await syncActivities(damaged, store)).toEqual({
    added: 1,
    problem: "1 recording could not be read. Sync again to retry.",
  });
});

test("passes on Garmin's refusal, but not the details of other errors", async () => {
  const refuse = (error: Error): GarminClient => ({
    ...account([]),
    listActivities: async () => {
      throw error;
    },
  });
  expect(await syncActivities(refuse(new GarminError("Key expired.")), store)).toEqual({
    added: 0,
    problem: "Key expired.",
  });
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const { problem } = await syncActivities(refuse(new Error("/private/path")), store);
  expect(problem).toMatch(/could not be saved/);
  expect(problem).not.toContain("/private/path");
  expect(log).toHaveBeenCalled();
  log.mockRestore();
});
