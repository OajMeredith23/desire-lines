import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { join } from "node:path";
import { dataFolder, readIfPresent, writePrivately } from "@/lib/dataFiles";

/** The longest that browsers keep a cookie. */
export const REMEMBERED_SECONDS = 400 * 24 * 60 * 60;

const KEY = /^[0-9a-f]{64}$/;

/**
 * Remembers devices without a list of them. Each holds the time it signed in, signed with a
 * random key kept here. Replacing the key forgets every device. So does a new passcode.
 */
export function createDevices(
  passcode: string,
  folder = dataFolder(),
  now: () => number = Date.now,
) {
  const file = join(folder, "device-key");

  async function readKey(): Promise<string | null> {
    const key = (await readIfPresent(file))?.toString("utf8") ?? "";
    return KEY.test(key) ? key : null;
  }

  async function replaceKey(): Promise<string> {
    const key = randomBytes(32).toString("hex");
    await writePrivately(file, key);
    return key;
  }

  const sign = (key: string, time: string) =>
    createHmac("sha256", key).update(`${time}\n${passcode}`).digest("hex");

  return {
    /** What the device should keep, to be recognised next time. */
    async remember(): Promise<string> {
      const time = String(now());
      return `${time}.${sign((await readKey()) ?? (await replaceKey()), time)}`;
    },
    async recognises(token: string | undefined): Promise<boolean> {
      const [, time, signature] = /^(\d+)\.([0-9a-f]{64})$/.exec(token ?? "") ?? [];
      const key = time && (await readKey());
      if (!key) return false;
      const expected = sign(key, time);
      return (
        timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) &&
        now() - Number(time) < REMEMBERED_SECONDS * 1000
      );
    },
    async forgetAll(): Promise<void> {
      await replaceKey();
    },
  };
}
