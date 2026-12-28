/** @jest-environment node */
import { mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createDevices, REMEMBERED_SECONDS } from "./devices";

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "desire-lines-"));
});
afterEach(() => rm(folder, { recursive: true }));

test("recognises a device after a restart, without storing the passcode on it", async () => {
  const token = await createDevices("invented", folder).remember();
  expect(token).not.toContain("invented");
  expect(await createDevices("invented", folder).recognises(token)).toBe(true);
  expect((await stat(join(folder, "device-key"))).mode & 0o777).toBe(0o600);
});

test("refuses a missing, altered or invented token", async () => {
  const devices = createDevices("invented", folder);
  expect(await devices.recognises("1.".padEnd(66, "0"))).toBe(false);
  const token = await devices.remember();
  const [time, signature] = token.split(".");
  for (const bad of [
    undefined,
    "",
    "nonsense",
    `${Number(time) + 1}.${signature}`,
    `${time}.${"0".repeat(64)}`,
    `${token}0`,
  ]) {
    expect(await devices.recognises(bad)).toBe(false);
  }
});

test("forgets every device on request, or when the passcode changes", async () => {
  const devices = createDevices("invented", folder);
  const tokens = [await devices.remember(), await devices.remember()];
  expect(await createDevices("different", folder).recognises(tokens[0])).toBe(false);
  await devices.forgetAll();
  for (const token of tokens) expect(await devices.recognises(token)).toBe(false);
  expect(await devices.recognises(await devices.remember())).toBe(true);
});

test("a damaged key lets nobody in until someone signs in again", async () => {
  const devices = createDevices("invented", folder);
  const token = await devices.remember();
  await writeFile(join(folder, "device-key"), "");
  expect(await devices.recognises(token)).toBe(false);
  expect(await devices.recognises(await devices.remember())).toBe(true);
});

test("a device is asked again after it has been remembered for long enough", async () => {
  let time = 1_000_000;
  const devices = createDevices("invented", folder, () => time);
  const token = await devices.remember();
  time += REMEMBERED_SECONDS * 1000 - 1;
  expect(await devices.recognises(token)).toBe(true);
  time += 1;
  expect(await devices.recognises(token)).toBe(false);
});
