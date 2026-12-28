import { expect, test } from "@playwright/test";
import { blankBasemap, mapReady } from "../helpers";
import { storyUrl } from "./stories";

test("clicking a line selects it, and clicking the background clears it", async ({
  page,
}) => {
  await blankBasemap(page);
  await page.goto(storyUrl("map-routemap--interactive", "light"));
  await mapReady(page);
  const status = page.getByRole("status");
  const box = (await page.locator("canvas").boundingBox())!;

  // The line runs between opposite corners of its bounds, so it crosses the centre.
  await expect(async () => {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(status).toHaveText("Selected: straight", { timeout: 500 });
  }).toPass({ timeout: 10_000 });

  // Halfway down the left edge, clear of the line and the legend.
  await page.mouse.click(box.x + 20, box.y + box.height / 2);
  await expect(status).toHaveText("Selected: none");
});
