"use server";

import { refresh } from "next/cache";
import { isAllowed, SIGNED_OUT } from "@/access/session";
import { createGarminClient } from "@/garmin/client";
import { createGarminStore } from "@/garmin/store";
import { syncActivities, type SyncOutcome } from "@/garmin/syncActivities";

let running: Promise<SyncOutcome> | undefined;

/** Brings the map up to date with Garmin. */
export async function syncGarmin(): Promise<SyncOutcome> {
  if (!(await isAllowed())) return { added: 0, problem: SIGNED_OUT };
  const apiKey = process.env.GARMIN_API_KEY;
  if (!apiKey) {
    return {
      added: 0,
      problem:
        "Add your Garmin key to .env.local as GARMIN_API_KEY, then restart the app.",
    };
  }
  // A second tab joins the sync in progress rather than writing the same files.
  running ??= syncActivities(
    // Someone is waiting, so give up sooner than the command line import does.
    createGarminClient({ apiKey, baseUrl: process.env.GARMIN_API_URL, attempts: 3 }),
    createGarminStore(),
  ).finally(() => {
    running = undefined;
  });
  const outcome = await running;
  refresh();
  return outcome;
}
