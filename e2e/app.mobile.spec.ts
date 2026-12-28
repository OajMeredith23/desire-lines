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
