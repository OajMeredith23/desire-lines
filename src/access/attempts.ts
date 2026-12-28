/** Wrong attempts allowed before any waiting. */
const FREE = 5;
const LONGEST_WAIT_SECONDS = 300;

/**
 * Slows down guessing. Counts everyone together, because the address of a device can be
 * faked. Devices already remembered are not affected.
 */
export function createAttemptLimit(now: () => number = Date.now) {
  let wrong = 0;
  let blockedUntil = 0;
  return {
    /** Whole seconds until the next attempt is allowed. */
    wait: () => Math.max(0, Math.ceil((blockedUntil - now()) / 1000)),
    failed() {
      wrong++;
      if (wrong < FREE) return;
      const seconds = Math.min(2 ** (wrong - FREE + 1), LONGEST_WAIT_SECONDS);
      blockedUntil = now() + seconds * 1000;
    },
    succeeded() {
      wrong = 0;
      blockedUntil = 0;
    },
  };
}
