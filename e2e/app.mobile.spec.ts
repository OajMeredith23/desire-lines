import { expect, test } from "@playwright/test";
import { blankBasemap, mapReady } from "./helpers";

test("filter, select and hide the panel on a phone", async ({ page }) => {
  await blankBasemap(page);
  await page.goto("/");
  await mapReady(page);

  await page.getByRole("button", { name: "Race", exact: true }).tap();
  await expect(page.getByRole("status")).toHaveText("2 routes, 2 activities");
  await page.getByRole("button", { name: /Waterfront loop/ }).tap();
  await expect(page.getByRole("link", { name: /^View on Strava/ })).toHaveCount(1);

  await page.getByRole("button", { name: "Hide panel" }).tap();
  await expect(page.getByRole("heading", { name: "Waterfront loop" })).toBeHidden();
  await page.getByRole("button", { name: "Show panel" }).tap();
  await expect(page.getByRole("heading", { name: "Waterfront loop" })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("choose a ride on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await blankBasemap(page);
  await page.goto("/");
  await mapReady(page);
  await page.screenshot({ path: test.info().outputPath("map.png") });

  await page.getByRole("button", { name: "Where shall I ride?" }).tap();
  await page.getByRole("button", { name: "Distance", exact: true }).tap();
  await page.getByRole("button", { name: "25 km" }).tap();
  await page.getByText("Include routes that start further away").tap();
  await expect(page.getByRole("article")).toHaveCount(3);
  await page.screenshot({ path: test.info().outputPath("ideas.png"), fullPage: true });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  await page.getByRole("button", { name: "Pentland ridge" }).tap();
  await expect(page.getByRole("heading", { name: "Pentland ridge" })).toBeInViewport();
  await page.getByRole("button", { name: "Ride ideas" }).tap();
  await expect(page.getByRole("button", { name: "Pentland ridge" })).toBeInViewport();
});
