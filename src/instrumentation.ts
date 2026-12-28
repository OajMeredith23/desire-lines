import { accessProblem } from "@/access/settings";

/** Runs once, before the server answers anything. */
export function register() {
  const problem = accessProblem();
  if (!problem) return;
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NODE_ENV === "production") {
    console.error(`Desire Lines did not start. ${problem}`);
    process.exit(1);
  }
  throw new Error(problem);
}
