import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { blankBasemap, mapReady } from "./helpers";

test.beforeEach(async ({ page }) => {
  await blankBasemap(page);
  await page.goto("/");
  await mapReady(page);
});

test("choosing a ride works with only the keyboard, and is remembered", async ({
  page,
}) => {
  const open = page.getByRole("button", { name: "Where shall I ride?" });
  await open.press("Enter");
  await expect(page.getByRole("heading", { name: "Where shall I ride?" })).toBeFocused();
  // Only what is on screen can be reached.
  await expect(page.getByRole("list", { name: "Routes" })).toBeHidden();

  // Most of the invented routes start far apart.
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(1);
  await page.getByRole("checkbox", { name: /further away/ }).press("Space");
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText("Pentlands loop");
  await expect(cards.nth(1)).toContainText("A bit shorter: 1h 23m");
  await expect(cards.nth(2)).toContainText("Much shorter: 48m");
  await page.screenshot({ path: test.info().outputPath("ideas.png") });

  await page.getByRole("button", { name: "Less time" }).press("Enter");
  await expect(page.getByRole("heading", { name: "Ideas for 1h 45m" })).toBeVisible();

  await cards.nth(0).getByRole("button").press("Enter");
  await expect(page.getByRole("heading", { name: "Pentlands loop" })).toBeFocused();
  await expect(cards).toHaveCount(3); // Its three activities.
  await page.screenshot({ path: test.info().outputPath("route.png") });
  await page.getByRole("button", { name: "Ride ideas" }).press("Enter");
  await expect(cards.nth(0).getByRole("button")).toBeFocused();

  await page.getByRole("button", { name: "Map", exact: true }).press("Enter");
  await expect(open).toBeFocused();

  await page.reload();
  await mapReady(page);
  await open.click();
  await expect(page.getByRole("heading", { name: "Ideas for 1h 45m" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /further away/ })).toBeChecked();
});

test("an idea opens even when the map's filters hide it", async ({ page }) => {
  await page.getByRole("button", { name: "Commute", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("1 route, 6 activities");
  await page.getByRole("button", { name: "Where shall I ride?" }).click();
  await page.getByRole("checkbox", { name: /further away/ }).click();
  await page.getByRole("button", { name: "Pentlands loop" }).click();
  await expect(page.getByRole("heading", { name: "Pentlands loop" })).toBeFocused();
  await expect(page.getByRole("status")).toHaveText("9 routes, 24 activities");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`has no accessibility violations in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Where shall I ride?" }).click();
    await page.getByRole("checkbox", { name: /further away/ }).click();
    await expect(page.getByRole("article")).toHaveCount(3);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.screenshot({ path: test.info().outputPath("ideas.png") });
  });
}
