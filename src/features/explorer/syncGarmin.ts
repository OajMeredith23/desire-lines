"use server";

import { refresh } from "next/cache";
import { createGarminClient } from "@/garmin/client";
import { createGarminStore } from "@/garmin/store";
import { syncActivities, type SyncOutcome } from "@/garmin/syncActivities";

let running: Promise<SyncOutcome> | undefined;

/**
 * Brings the map up to date with Garmin. There is no sign-in yet, so this relies on
 * the app being reachable only from the computer it runs on. Add a check here first
 * if that changes.
 */
export async function syncGarmin(): Promise<SyncOutcome> {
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
