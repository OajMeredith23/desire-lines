import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

/**
 * Where personal data lives. Ignored by Git: it shows where someone lives.
 * Tests set DESIRE_LINES_DATA, so that they never open the real folder.
 */
export function dataFolder(): string {
  return process.env.DESIRE_LINES_DATA ?? ".data";
}

/** Writes beside the target, then renames, so a crash never leaves half a file. */
export async function writePrivately(path: string, content: Buffer | string) {
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  await writeFile(`${path}.partial`, content, { mode: 0o600 });
  await rename(`${path}.partial`, path);
}

export function readIfPresent(path: string): Promise<Buffer | null> {
  return ifPresent(() => readFile(path));
}

/** Null when the file does not exist. Other problems still throw. */
export async function ifPresent<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
