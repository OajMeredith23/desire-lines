import type { GarminActivity } from "./convert";
import { unzipFirst } from "./unzip";

const BASE_URL = "https://personal.connectapi.garmin.com";
const PAGE_SIZE = 99;
const LONGEST_WAIT_SECONDS = 120;

/** A problem worth stopping for. The message is safe to show and holds no secrets. */
export class GarminError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "GarminError";
  }
}

export interface GarminClient {
  /** Every activity on the account, newest first. */
  listActivities(): Promise<GarminActivity[]>;
  /** The original recording, or null if Garmin holds no FIT file for it. */
  downloadFit(activityId: number): Promise<Buffer | null>;
}

export interface GarminClientOptions {
  apiKey: string;
  baseUrl?: string;
  /** How often to try each request before giving up. */
  attempts?: number;
  fetch?: typeof fetch;
  sleep?: (milliseconds: number) => Promise<void>;
  onWait?: (seconds: number) => void;
}

/** Reads one person's own data through the Garmin Connect Personal API. */
export function createGarminClient({
  apiKey,
  baseUrl = BASE_URL,
  attempts = 5,
  fetch: send = fetch,
  sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)),
  onWait,
}: GarminClientOptions): GarminClient {
  let token: Promise<string> | undefined;

  async function request(path: string, init: RequestInit): Promise<Response> {
    for (let attempt = 1; ; attempt++) {
      const response = await send(`${baseUrl}${path}`, {
        ...init,
        signal: AbortSignal.timeout(30_000),
      }).catch(() => null);
      if (response?.ok) return response;

      const status = response?.status;
      const temporary = status === undefined || status === 429 || status >= 500;
      const asked = Number(response?.headers.get("retry-after"));
      const wait = asked > 0 ? asked : 2 ** attempt;
      if (!temporary || attempt === attempts || wait > LONGEST_WAIT_SECONDS) {
        throw new GarminError(explain(status), status);
      }
      onWait?.(wait);
      await sleep(wait * 1000);
    }
  }

  /** Garmin replies with the token itself, as plain text. It lasts 24 hours. */
  async function signIn(): Promise<string> {
    const response = await request(
      "/personalapitoken-service/personal-api/personal-api-key/token",
      { method: "POST", headers: { Accept: "*/*", Authorization: `ApiKey ${apiKey}` } },
    );
    const text = (await response.text()).trim();
    if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(text)) {
      throw new GarminError("Garmin accepted the key, but its reply was not a token.");
    }
    return text;
  }

  async function get(path: string, accept: string): Promise<Response> {
    token ??= signIn();
    return request(path, {
      headers: { Accept: accept, Authorization: `Bearer ${await token}` },
    });
  }

  return {
    async listActivities() {
      const byId = new Map<number, GarminActivity>();
      for (let start = 0; ; start += PAGE_SIZE) {
        const response = await get(
          `/activitylist-service/activities/search/activities?start=${start}&limit=${PAGE_SIZE}`,
          "application/json",
        );
        const page: unknown = await response.json().catch(() => null);
        if (!Array.isArray(page)) {
          throw new GarminError(
            "Garmin's list of activities was not in the usual format.",
          );
        }
        const before = byId.size;
        for (const activity of page as GarminActivity[]) {
          byId.set(activity.activityId, activity);
        }
        // The second check stops an endless loop if the server repeats a page.
        if (page.length < PAGE_SIZE || byId.size === before) return [...byId.values()];
      }
    },

    async downloadFit(activityId) {
      const response = await get(
        `/download-service/files/activity/${activityId}`,
        "application/zip, application/x-zip-compressed, application/octet-stream",
      );
      return unzipFirst(Buffer.from(await response.arrayBuffer()), ".fit");
    },
  };
}

function explain(status: number | undefined): string {
  if (status === undefined) return "Could not reach Garmin. Check your connection.";
  if (status === 401) return "Garmin did not accept the key. It may have expired.";
  if (status === 429) return "Garmin is limiting requests. Try again later.";
  return `Garmin answered with error ${status}.`;
}
