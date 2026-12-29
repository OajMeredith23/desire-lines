import { createServer, type Server } from "node:http";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { blankBasemap, coloursOnMap, mapReady } from "./helpers";

// Uses the invented import in e2e/data/imported.
test.beforeEach(async ({ page }) => {
  await blankBasemap(page);
  await page.goto("/");
  await mapReady(page);
});

test("shows imported activities, grouped, without the sample note or tags", async ({
  page,
}) => {
  await expect(page.getByRole("status")).toHaveText("3 routes, 4 activities");
  // The file also holds a run, as saved by earlier versions.
  await expect(page.getByText("Invented run")).toBeHidden();
  await expect(page.getByText("These routes are invented")).toBeHidden();
  await expect(page.getByRole("group", { name: "Tags" })).toBeHidden();
  await expect.poll(() => coloursOnMap(page)).toBeGreaterThan(5);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("links each activity to Garmin Connect", async ({ page }) => {
  await page.getByRole("button", { name: /Invented loop again/ }).click();
  const links = page.getByRole("link", { name: /^View on Garmin Connect/ });
  await expect(links).toHaveCount(2);
  await expect(links.first()).toHaveAttribute(
    "href",
    "https://connect.garmin.com/app/activity/3",
  );
});

test.describe("the forecast", () => {
  let weather: Server;
  let working: boolean;
  const asked: string[] = [];

  test.beforeAll(async () => {
    // Stands in for Open-Meteo. The port matches WEATHER_API_URL in playwright.config.ts.
    weather = createServer((request, response) => {
      asked.push(request.url ?? "");
      if (!working) return void response.writeHead(500).end();
      const midnight = Date.parse("2026-06-10T00:00Z") / 1000;
      const time = Array.from({ length: 72 }, (_, i) => midnight + i * 3600);
      const all = (value: number) => time.map(() => value);
      const days = [0, 1, 2].map((day) => midnight + day * 86_400);
      response.setHeader("Content-Type", "application/json");
      response.end(
        JSON.stringify({
          timezone: "UTC",
          hourly: {
            time,
            weather_code: time.map(
              (_, i) => [0, 2, 45, 63, 82, 95][Math.floor(i / 3) % 6],
            ),
            precipitation_probability: all(60),
            precipitation: all(1.3),
            apparent_temperature: all(11),
            wind_speed_10m: all(18),
            wind_gusts_10m: all(35),
            wind_direction_10m: all(270),
          },
          daily: {
            time: days,
            sunrise: days.map((day) => day + 6 * 3600),
            sunset: days.map((day) => day + 21 * 3600),
          },
        }),
      );
    });
    await new Promise<void>((resolve) => weather.listen(3112, "localhost", resolve));
  });
  test.afterAll(() => new Promise((resolve) => weather.close(resolve)));

  test("ideas work without it, and it shows once it can be loaded", async ({ page }) => {
    working = false;
    await page.clock.setFixedTime("2026-06-10T14:20:00Z");
    await page.getByRole("button", { name: "Where shall I ride?" }).click();
    const bar = page.getByRole("button", { name: "Forecast" });
    await expect(bar).toHaveAttribute("aria-expanded", "false");
    await page.screenshot({ path: test.info().outputPath("closed.png") });
    expect(asked).toEqual([]);
    await bar.click();
    await expect(page.getByText("The forecast could not be loaded.")).toBeVisible();
    await expect(page.getByRole("article").first()).toBeVisible();

    working = true;
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByText("Sunset in 6 hours 40 minutes")).toBeVisible();
    await expect(
      page.getByRole("row", { name: /^12–15 \S.* 60%, moderate 11° 18/ }),
    ).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.screenshot({ path: test.info().outputPath("forecast.png") });
    await page.setViewportSize({ width: 360, height: 900 });
    await page.getByRole("heading", { name: "Forecast" }).scrollIntoViewIfNeeded();
    await page.screenshot({
      path: test.info().outputPath("phone.png"),
      fullPage: true,
    });

    // Still open after looking at a route.
    await page.getByRole("article").first().getByRole("button").click();
    await page.getByRole("button", { name: "Ride ideas" }).click();
    await expect(page.getByText("Sunset in 6 hours 40 minutes")).toBeVisible();

    // The service learns the place only to one decimal.
    for (const url of asked) {
      const query = new URL(url, "http://localhost").searchParams;
      expect(query.get("latitude")).toMatch(/^-?\d+(\.\d)?$/);
      expect(query.get("longitude")).toMatch(/^-?\d+(\.\d)?$/);
    }
  });
});
