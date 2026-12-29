import { readFile, rm } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Position } from "@/domain/types";
import { fitFile, zipFile } from "@/garmin/testFiles";
import { blankBasemap, mapReady } from "./helpers";

// Matches DESIRE_LINES_DATA and GARMIN_API_URL in playwright.config.ts.
const DATA = "e2e/data/sync";
const GARMIN_PORT = 3110;

const paths: Record<number, [...Position, height: number][]> = {
  1: [
    [2.6, 39.6, 20],
    [2.7, 39.7, 220],
  ],
  2: [
    [2.8, 39.6, 30],
    [2.9, 39.5, 40],
  ],
};

let garmin: Server;
let ids: number[];
let keyAccepted: boolean;

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  // Stands in for Garmin. The app must never reach the real one from a test.
  garmin = createServer((request, response) => {
    const url = request.url ?? "";
    if (!keyAccepted) return void response.writeHead(401).end();
    if (url.endsWith("/token")) return void response.end("aa.bb.cc");
    if (url.includes("/activities?")) {
      const list = ids.map((activityId) => ({
        activityId,
        activityName: `Invented ride ${activityId}`,
        startTimeLocal: `2026-06-0${activityId} 08:00:00`,
        activityType: { typeKey: "cycling" },
        distance: 14000,
        duration: 2400,
      }));
      const run = { ...list[0], activityId: 9, activityType: { typeKey: "running" } };
      return void response.end(JSON.stringify([run, ...list]));
    }
    response.end(zipFile("ride.fit", fitFile(paths[Number(url.split("/").pop())])));
  });
  await new Promise<void>((resolve) => garmin.listen(GARMIN_PORT, "localhost", resolve));
});
test.afterAll(() => new Promise((resolve) => garmin.close(resolve)));

test.beforeEach(async ({ page }) => {
  await rm(DATA, { recursive: true, force: true });
  ids = [1];
  keyAccepted = true;
  await blankBasemap(page);
  await page.goto("/");
  await mapReady(page);
});

test("the first sync replaces the sample routes, and the next adds new ones", async ({
  page,
}) => {
  const sync = page.getByRole("button", { name: "Sync", exact: true });
  await expect(page.getByText("These routes are invented")).toBeVisible();
  await expect(page.getByText("Not synced with Garmin yet")).toBeVisible();

  await sync.click();
  await expect(page.getByText("1 new activity.")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("1 route, 1 activity");
  await expect(page.getByText("These routes are invented")).toBeHidden();
  await expect(page.getByText(/^Synced \d/)).toBeVisible();
  await mapReady(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.screenshot({ path: test.info().outputPath("synced.png") });

  // An open route stays open while the list behind it grows.
  await page.getByRole("button", { name: /Invented ride 1/ }).click();
  await expect(page.getByRole("figure")).toContainText("One main climb of 200 m");

  const downloading = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download GPX" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("Invented ride 1.gpx");
  const gpx = await readFile(await download.path(), "utf8");
  expect(gpx).toContain('<trkpt lat="39.700000" lon="2.700000"><ele>220.0</ele></trkpt>');
  expect(gpx).not.toContain("<time>");
  await page.screenshot({ path: test.info().outputPath("gpx.png") });

  ids = [2, 1];
  await sync.click();
  await expect(page.getByRole("status")).toHaveText("2 routes, 2 activities");
  await expect(
    page.getByRole("heading", { name: "Invented ride 1" }).first(),
  ).toBeVisible();

  await sync.click();
  await expect(page.getByText("No new activities.")).toBeVisible();
});

test("explains a refused key and keeps the routes on screen", async ({ page }) => {
  keyAccepted = false;
  await page.getByRole("button", { name: "Sync", exact: true }).click();
  await expect(page.getByText("Garmin did not accept the key.")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("9 routes, 24 activities");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
