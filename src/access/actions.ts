"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { createAttemptLimit } from "./attempts";
import { createDevices, REMEMBERED_SECONDS } from "./devices";
import { DEVICE_COOKIE, isAllowed } from "./session";
import { accessProblem, readPasscode } from "./settings";

const attempts = createAttemptLimit();

/** Remembers this device if the passcode is right. Otherwise resolves with what is wrong. */
export async function signIn(
  _previous: string | undefined,
  form: FormData,
): Promise<string | undefined> {
  const passcode = readPasscode();
  if (accessProblem() || !passcode) {
    return "The passcode is not set up. Start the app again to see what to do.";
  }
  const wait = attempts.wait();
  if (wait > 0) return `Too many wrong attempts. Try again in ${inWords(wait)}.`;
  if (!isSame(String(form.get("passcode") ?? ""), passcode)) {
    attempts.failed();
    return "That is not the passcode.";
  }
  attempts.succeeded();
  (await cookies()).set(DEVICE_COOKIE, await createDevices(passcode).remember(), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: REMEMBERED_SECONDS,
    // Not `secure`: on a home network the app is opened over plain HTTP.
  });
  refresh();
}

/** Signs every device out, this one included. */
export async function forgetDevices(): Promise<void> {
  const passcode = readPasscode();
  if (!passcode || !(await isAllowed())) return;
  await createDevices(passcode).forgetAll();
  (await cookies()).delete(DEVICE_COOKIE);
  refresh();
}

/** Compares hashes, so that neither the time taken nor the length gives anything away. */
function isSame(a: string, b: string): boolean {
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function inWords(seconds: number): string {
  if (seconds > 90) return `${Math.ceil(seconds / 60)} minutes`;
  return seconds === 1 ? "1 second" : `${seconds} seconds`;
}
