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
