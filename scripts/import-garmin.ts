// Imports bike rides from Garmin into .data/garmin. Run: npm run import:garmin
import { groupRoutes } from "@/domain/groupRoutes";
import { createGarminClient } from "@/garmin/client";
import { importActivities } from "@/garmin/importActivities";
import { createGarminStore, garminFolder } from "@/garmin/store";

async function main() {
  const apiKey = process.env.GARMIN_API_KEY;
  if (!apiKey) throw new Error("GARMIN_API_KEY is not set in .env.local.");

  const client = createGarminClient({
    apiKey,
    baseUrl: process.env.GARMIN_API_URL,
    onWait: (seconds) => console.log(`Waiting ${seconds} seconds before trying again.`),
  });
  console.log("Asking Garmin for your activities.");
  const store = createGarminStore();
  const result = await importActivities(client, store, (done, total) => {
    if (done % 25 === 0 || done === total) console.log(`  ${done} of ${total}`);
  });

  console.log(
    `\nReady for the map: ${result.imported} (${result.downloaded} new downloads)`,
  );
  console.log(`With height, for elevation graphs: ${result.withHeight}`);
  console.log(
    `Left out: ${result.notRides} other sports, virtual or indoor, ${result.withoutGps} without GPS`,
  );
  if (result.failed) console.log(`Could not be read: ${result.failed}`);
  const repeats = groupRoutes((await store.readActivities()) ?? []).map(
    (r) => r.activityIds.length,
  );
  console.log(
    `Routes: ${repeats.length}. Done more than once: ${repeats.filter((n) => n > 1).length}. ` +
      `Most repeats: ${Math.max(0, ...repeats)}.`,
  );
  console.log(`Saved in ${garminFolder()}`);
  if (result.stoppedBecause) {
    console.error(
      `\nStopped early. ${result.stoppedBecause} Run this again to continue.`,
    );
    process.exitCode = 1;
  }
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
