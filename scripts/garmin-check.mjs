// Reports what the Garmin Personal API offers for this account, in totals only.
// Prints no names, places, dates or keys, and saves nothing.
//
//   node --env-file=.env.local scripts/garmin-check.mjs
//
// API reference: https://developer.garmin.com/gc-developer-program/personal/swagger-docs/

import { inflateRawSync } from "node:zlib";
import { Decoder, Stream } from "@garmin/fitsdk";

const API = process.env.GARMIN_API_URL ?? "https://personal.connectapi.garmin.com";
const PAGE_SIZE = 99;
const MAX_PAGES = 200;

class CheckError extends Error {}

async function request(path, options) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      signal: AbortSignal.timeout(30_000),
    });
    if (response.ok) return response;
    const wait = Number(response.headers.get("retry-after")) || attempt * 5;
    if (response.status === 429 && attempt <= 3 && wait <= 60) {
      console.log(`Garmin asked us to slow down. Waiting ${wait} seconds.`);
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
      continue;
    }
    const hint = {
      401: "The key was not accepted. It may be mistyped, expired or deleted.",
      403: "The key is not allowed to do this.",
      429: "Too many requests. Try again later.",
    }[response.status];
    throw new CheckError(
      `Garmin answered ${response.status} for ${path.split("?")[0].replace(/\d{5,}/, "…")}. ${hint ?? ""}`,
    );
  }
}

/** Garmin replies with the token itself, as plain text. */
async function getToken(key) {
  const response = await request(
    "/personalapitoken-service/personal-api/personal-api-key/token",
    { method: "POST", headers: { Accept: "*/*", Authorization: `ApiKey ${key}` } },
  );
  const token = (await response.text()).trim();
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) {
    throw new CheckError("Garmin accepted the key, but its reply was not a token.");
  }
  return token;
}

async function readList(response) {
  const type = response.headers.get("content-type") ?? "no content type";
  const list = await response.json().catch(() => null);
  if (!Array.isArray(list)) {
    throw new CheckError(
      `Expected a list of activities, but got something else (${type}).`,
    );
  }
  return list;
}

async function getActivities(headers) {
  const byId = new Map();
  for (let page = 0; page < MAX_PAGES; page++) {
    const response = await request(
      `/activitylist-service/activities/search/activities?start=${page * PAGE_SIZE}&limit=${PAGE_SIZE}`,
      { headers: { ...headers, Accept: "application/json" } },
    );
    const batch = await readList(response);
    const before = byId.size;
    for (const activity of batch) byId.set(activity.activityId, activity);
    // Stop on the last page, and also if the server repeats itself.
    if (batch.length < PAGE_SIZE || byId.size === before) return [...byId.values()];
  }
  console.log(`Stopped after ${MAX_PAGES} pages. There may be more.`);
  return [...byId.values()];
}

function printCounts(title, values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  console.log(`\n${title}`);
  for (const [value, n] of [...counts].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(n).padStart(5)}  ${value}`);
  }
}

/** The files inside a ZIP. */
function unzip(bytes) {
  const files = [];
  let at = 0;
  while ((at = bytes.indexOf("PK\x01\x02", at, "latin1")) !== -1) {
    const method = bytes.readUInt16LE(at + 10);
    const size = bytes.readUInt32LE(at + 20);
    const nameLength = bytes.readUInt16LE(at + 28);
    const local = bytes.readUInt32LE(at + 42);
    const name = bytes.toString("utf8", at + 46, at + 46 + nameLength);
    const start =
      local + 30 + bytes.readUInt16LE(local + 26) + bytes.readUInt16LE(local + 28);
    const data = bytes.subarray(start, start + size);
    files.push({
      extension: name.split(".").pop().toLowerCase(),
      content: method === 0 ? data : inflateRawSync(data),
    });
    at += 46 + nameLength;
  }
  return files;
}

/** Counts a file's recorded points, and how many of them have a position. */
function countPoints({ extension, content }) {
  if (extension !== "fit") return `${extension} file, not read`;
  const { messages } = new Decoder(Stream.fromBuffer(content)).read();
  const records = messages.recordMesgs ?? [];
  const placed = records.filter((r) => r.positionLat != null && r.positionLong != null);
  return `fit, ${records.length} points, ${placed.length} with a position`;
}

async function main() {
  const key = process.env.GARMIN_API_KEY;
  if (!key) throw new CheckError("GARMIN_API_KEY is not set in .env.local.");

  const headers = { Authorization: `Bearer ${await getToken(key)}` };
  console.log("Signed in to Garmin.");

  const activities = await getActivities(headers);
  console.log(`\nActivities: ${activities.length}.`);
  if (activities.length === 0) return;

  printCounts(
    "By year",
    activities.map((a) => a.startTimeLocal?.slice(0, 4) ?? "missing"),
  );
  printCounts(
    "By type",
    activities.map((a) => a.activityType?.typeKey ?? "missing"),
  );
  printCounts(
    "By event type",
    activities.map((a) => a.eventType?.typeKey ?? "missing"),
  );

  const typeOf = (activity) => activity.activityType?.typeKey ?? "missing";
  printCounts(
    "By type, for activities with a start position",
    activities.filter((a) => a.startLatitude != null).map(typeOf),
  );
  printCounts(
    "Garmin's hasPolyline field",
    activities.map((a) => String(a.hasPolyline ?? "missing")),
  );

  console.log("\nFields filled in");
  for (const field of [
    "activityName",
    "startTimeLocal",
    "distance",
    "movingDuration",
    "elevationGain",
  ]) {
    const filled = activities.filter((activity) => activity[field] != null).length;
    console.log(`  ${field}: ${filled} of ${activities.length}`);
  }

  // The newest and oldest of each type, as old files may be stored differently.
  console.log("\nSample files, checked and thrown away");
  for (const type of new Set(activities.map(typeOf))) {
    const ofType = activities.filter((activity) => typeOf(activity) === type);
    for (const { activityId } of new Set([ofType[0], ofType.at(-1)])) {
      const response = await request(`/download-service/files/activity/${activityId}`, {
        headers: {
          ...headers,
          Accept:
            "application/zip, application/x-zip-compressed, application/octet-stream",
        },
      });
      const files = unzip(Buffer.from(await response.arrayBuffer()));
      const found = files.map(countPoints).join("; ") || "not a ZIP file";
      console.log(`  ${type}: ${found}`);
    }
  }
}

try {
  await main();
} catch (error) {
  if (error instanceof CheckError) console.error(error.message);
  else if (error.name === "TimeoutError" || error.message === "fetch failed") {
    console.error("Could not reach Garmin. Check your connection.");
  } else console.error(`Bug in this script: ${error.stack}`);
  process.exitCode = 1;
}
