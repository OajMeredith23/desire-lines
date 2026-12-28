import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { blankBasemap, mapReady } from "../helpers";
import { stories, storyUrl } from "./stories";

test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const theme of ["light", "dark"]) {
  for (const { id, title, name } of stories) {
    test(`${title} / ${name} (${theme})`, async ({ page }) => {
      await blankBasemap(page);
      await page.goto(storyUrl(id, theme));
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.locator("#storybook-root > *").first()).toBeAttached();
      await expect(page.locator(".sb-errordisplay")).toBeHidden();
      if (title === "Map/RouteMap") await mapReady(page);
      const { violations } = await new AxeBuilder({ page })
        // Whole-page rules, which do not apply to a component on its own.
        .disableRules([
          "region",
          "landmark-one-main",
          "page-has-heading-one",
          "heading-order",
        ])
        .analyze();
      expect(violations).toEqual([]);
    });
  }
}
