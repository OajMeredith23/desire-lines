import { cookies } from "next/headers";
import { createDevices } from "./devices";
import { accessProblem, readPasscode } from "./settings";

export const DEVICE_COOKIE = "desire-lines-device";

/** What to tell someone whose device was forgotten while the app was open. */
export const SIGNED_OUT = "This device needs the passcode again. Reload the page.";

/**
 * Whether this request may see or change anything. Call it first in every page, Route Handler
 * and Server Action: each can be reached directly, whatever is on screen.
 */
export async function isAllowed(): Promise<boolean> {
  if (accessProblem()) return false;
  const passcode = readPasscode();
  if (!passcode) return true;
  const token = (await cookies()).get(DEVICE_COOKIE)?.value;
  return createDevices(passcode).recognises(token);
}
