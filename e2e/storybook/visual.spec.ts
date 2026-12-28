import { expect, test } from "@playwright/test";
import { blankBasemap, mapReady } from "../helpers";
import { foundations, storyUrl } from "./stories";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const keyStories = [
  "ui-button--primary",
  "ui-button--secondary",
  "ui-chip--selected",
  "ui-input--with-error",
  "ui-slider--default",
  "ui-dialog--open",
  "domain-activitycard--tagged",
  "domain-filterbar--active",
  "domain-routepanel--many-activities",
  "map-maplegend--all-sports",
  "map-routemap--selected",
];

for (const theme of ["light", "dark"]) {
  for (const id of keyStories) {
    test(`${id} (${theme})`, async ({ page }) => {
      await blankBasemap(page);
      await page.goto(storyUrl(id, theme));
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      if (id.startsWith("map-routemap")) await mapReady(page);
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`${id}-${theme}.png`, {
        maxDiffPixelRatio: 0.01,
      });
    });
  }
}

for (const { id, title } of foundations) {
  test(`${title} renders`, async ({ page }) => {
    await page.goto(storyUrl(id, "light", "docs"));
    await expect(page.locator("#storybook-docs h1").first()).toBeVisible();
  });
}
