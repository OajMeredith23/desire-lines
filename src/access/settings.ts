const SHORTEST = 6;

type Env = Record<string, string | undefined>;

/** The passcode to ask for. Undefined when only this computer can open the app. */
export function readPasscode(env: Env = process.env): string | undefined {
  return env.DESIRE_LINES_PASSCODE || undefined;
}

/**
 * Why the app is not safe to open, if it is not. Nothing is shown while there is a problem,
 * so a setup mistake locks everyone out rather than letting everyone in.
 */
export function accessProblem(env: Env = process.env): string | undefined {
  const passcode = readPasscode(env);
  if (passcode) {
    return passcode.length < SHORTEST
      ? `DESIRE_LINES_PASSCODE must have at least ${SHORTEST} characters.`
      : undefined;
  }
  // Set by the npm scripts that accept connections only from this computer.
  if (env.DESIRE_LINES_LOCAL_ONLY === "1") return undefined;
  return "Set DESIRE_LINES_PASSCODE, or start with `npm run dev` or `npm start`, which only this computer can open.";
}
