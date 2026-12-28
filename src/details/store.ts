import { readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { isSurface, NO_DETAILS, type SavedDetails } from "@/domain/routeDetails";
import { dataFolder, ifPresent, readIfPresent, writePrivately } from "@/lib/dataFiles";
import { toDay } from "@/lib/day";

const BACKUPS_KEPT = 30;
const BACKUP_NAME = /^route-details-\d{4}-\d{2}-\d{2}\.json$/;

export interface DetailsStore {
  /** Throws if the file is damaged, so that nothing overwrites it. */
  read(): Promise<SavedDetails[]>;
  /** Applies a change after any already in progress, then backs up the result. */
  update(change: (saved: SavedDetails[]) => SavedDetails[]): Promise<void>;
  /** The file as stored, or null if there is none. */
  readFile(): Promise<Buffer | null>;
}

// Shared by every store, so that two requests never write over each other.
let queue: Promise<unknown> = Promise.resolve();

/** Favourites, names and notes. Separate from imports, which never touch them. */
export function createDetailsStore(
  folder = dataFolder(),
  today = () => toDay(new Date()),
): DetailsStore {
  const file = join(folder, "route-details.json");
  const backups = join(folder, "backups");

  async function read() {
    const content = await readIfPresent(file);
    return content ? parse(content.toString("utf8")) : [];
  }

  async function removeOldBackups() {
    const names = (await readdir(backups)).filter((name) => BACKUP_NAME.test(name));
    const old = names.sort().slice(0, -BACKUPS_KEPT);
    await Promise.all(old.map((name) => ifPresent(() => rm(join(backups, name)))));
  }

  return {
    read,
    readFile: () => readIfPresent(file),
    update(change) {
      const result = queue.then(async () => {
        const routes = change(await read());
        const content = JSON.stringify({ version: 1, routes }, null, 2);
        await writePrivately(file, content);
        // Rewritten through the day, so each copy is how that day ended.
        await writePrivately(join(backups, `route-details-${today()}.json`), content);
        await removeOldBackups();
      });
      queue = result.catch(() => {});
      return result;
    },
  };
}

function parse(text: string): SavedDetails[] {
  const { version, routes } = JSON.parse(text) ?? {};
  if (version !== 1 || !Array.isArray(routes) || !routes.every(isSavedDetails)) {
    throw new Error("route-details.json is not in the expected format");
  }
  // Files from earlier versions leave out the details added since.
  return routes.map((entry) => ({ ...NO_DETAILS, ...entry }));
}

function isSavedDetails(entry: Partial<SavedDetails> | null): entry is SavedDetails {
  return (
    Array.isArray(entry?.rideIds) &&
    typeof entry.favourite === "boolean" &&
    typeof entry.hidden === "boolean" &&
    typeof entry.name === "string" &&
    typeof entry.note === "string" &&
    (entry.reviewed === undefined || typeof entry.reviewed === "boolean") &&
    (entry.surface === undefined || entry.surface === null || isSurface(entry.surface))
  );
}
