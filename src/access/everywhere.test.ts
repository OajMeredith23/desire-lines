/** @jest-environment node */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { saveRouteDetails } from "@/features/explorer/saveRouteDetails";
import { syncGarmin } from "@/features/explorer/syncGarmin";
import { GET } from "@/app/route-details/route";
import { GET as getForecast } from "@/app/forecast/route";
import { GET as getGpx } from "@/app/routes/[id]/gpx/route";
import { forgetDevices, signIn } from "./actions";

const jar = new Map<string, string>();
jest.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => jar.has(name) && { value: jar.get(name) },
    set: (name: string, value: string) => jar.set(name, value),
    delete: (name: string) => jar.delete(name),
  }),
}));
jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("next/server", () => ({ connection: async () => {} }));

// Nothing here may be reached without the passcode.
const mockReached = jest.fn();
jest.mock("@/garmin/store", () => ({
  createGarminStore: () => {
    mockReached();
    throw new Error("reached the rides");
  },
}));
jest.mock("@/details/store", () => ({
  createDetailsStore: () => {
    mockReached();
    throw new Error("reached the details");
  },
}));
const mockReplaceKey = jest.fn();
jest.mock("@/lib/dataFiles", () => ({
  dataFolder: () => "nowhere",
  readIfPresent: async () => null,
  writePrivately: async () => mockReplaceKey(),
}));

beforeEach(() => {
  jar.clear();
  jest.clearAllMocks();
  process.env.DESIRE_LINES_PASSCODE = "invented";
  process.env.GARMIN_API_KEY = "invented";
});
afterEach(() => {
  delete process.env.DESIRE_LINES_PASSCODE;
  delete process.env.GARMIN_API_KEY;
});

test("without the passcode every action and download is refused", async () => {
  expect((await syncGarmin()).problem).toMatch(/passcode/);
  expect(await saveRouteDetails("route-1", { favourite: true })).toMatch(/passcode/);
  expect((await GET()).status).toBe(401);
  expect((await getForecast()).status).toBe(401);
  const route = { params: Promise.resolve({ id: "route-1" }) };
  expect((await getGpx(new Request("http://localhost"), route)).status).toBe(401);
  await forgetDevices();
  expect(mockReplaceKey).not.toHaveBeenCalled();
  expect(mockReached).not.toHaveBeenCalled();
});

test("a wrong passcode does not remember the device", async () => {
  const form = new FormData();
  form.set("passcode", "Invented");
  expect(await signIn(undefined, form)).toBe("That is not the passcode.");
  expect(await signIn(undefined, new FormData())).toBe("That is not the passcode.");
  expect(jar.size).toBe(0);
});

// Fails when a new way in is added without a check.
test("every Server Action file, page and Route Handler checks for access", () => {
  const src = join(process.cwd(), "src");
  const ways = readdirSync(src, { recursive: true, encoding: "utf8" })
    .filter((path) => /\.tsx?$/.test(path) && !/\.test\./.test(path))
    .map((path) => ({ path, code: readFileSync(join(src, path), "utf8") }))
    .filter(
      ({ path, code }) =>
        /^\s*["']use server["']/m.test(code) || /^app\/(.*\/)?(page|route)\./.test(path),
    );
  expect(ways.length).toBeGreaterThanOrEqual(5);
  const unchecked = ways.filter(({ code }) => !code.includes("await isAllowed()"));
  expect(unchecked.map(({ path }) => path)).toEqual([]);
});
