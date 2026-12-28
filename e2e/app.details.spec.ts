import { cp, readFile, rm, writeFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { blankBasemap, mapReady } from "./helpers";

// Matches DESIRE_LINES_DATA in playwright.config.ts.
const DATA = "e2e/data/details";
const FILE = `${DATA}/route-details.json`;

test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ page }) => {
  await rm(DATA, { recursive: true, force: true });
  await cp("e2e/data/imported", DATA, { recursive: true });
  await blankBasemap(page);
  await open(page);
});

async function open(page: Page) {
  await page.goto("/");
  await mapReady(page);
}

test("details are saved, survive a reload and can be downloaded", async ({ page }) => {
  const download = page.getByRole("link", { name: "Download favourites and notes" });
  await expect(download).toBeHidden();

  await page.getByRole("button", { name: /Invented loop again/ }).click();
  const favourite = page.getByRole("button", { name: "Favourite", exact: true });
  await favourite.click();
  await expect(favourite).toHaveAttribute("aria-pressed", "true");

  // By keyboard, with Enter to save.
  await page.getByRole("button", { name: "Name and note" }).press("Enter");
  await page.getByRole("textbox", { name: "Note" }).fill("Café at halfway");
  await page.getByRole("textbox", { name: "Name" }).fill("Reservoir loop");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Reservoir loop" })).toBeVisible();
  await expect(page.getByText("Café at halfway")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.screenshot({ path: test.info().outputPath("details.png") });

  await open(page);
  const row = page.getByRole("button", { name: /Reservoir loop/ });
  await expect(row).toContainText("Favourite");
  await page.screenshot({ path: test.info().outputPath("list.png") });

  const [file] = await Promise.all([page.waitForEvent("download"), download.click()]);
  expect(file.suggestedFilename()).toMatch(/^route-details-\d{4}-\d\d-\d\d\.json$/);
  const { routes } = JSON.parse(await readFile(await file.path(), "utf8"));
  expect(routes).toEqual([
    {
      rideIds: ["garmin-1", "garmin-3"],
      favourite: true,
      name: "Reservoir loop",
      note: "Café at halfway",
      hidden: false,
      surface: null,
    },
  ]);
});

test("a route marked as gravel is the only gravel idea", async ({ page }) => {
  await page.getByRole("button", { name: /Invented loop again/ }).click();
  const gravel = page.getByRole("button", { name: "Gravel", exact: true });
  await expect(page.getByRole("button", { name: "Road", exact: true })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await gravel.press("Enter");
  await expect(gravel).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => readFile(FILE, "utf8").catch(() => "")).toContain("gravel");
  await page.screenshot({ path: test.info().outputPath("route.png") });

  await open(page);
  await page.getByRole("button", { name: "Where shall I ride?" }).click();
  await page.getByRole("checkbox", { name: /further away/ }).click();
  await gravel.click();
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Invented loop again");
  await expect(cards).toContainText("Gravel");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.screenshot({ path: test.info().outputPath("gravel.png") });
  await page.getByRole("button", { name: "Road", exact: true }).click();
  await expect(cards.filter({ hasText: "Invented loop again" })).toHaveCount(0);
});

test("a damaged file is left alone, and the map still works", async ({ page }) => {
  await writeFile(FILE, "{ damaged");
  await open(page);
  await expect(page.getByText(/could not be read/)).toBeVisible();
  await page.getByRole("button", { name: /Invented loop again/ }).click();
  await expect(page.getByRole("button", { name: "Favourite", exact: true })).toBeHidden();
  expect(await readFile(FILE, "utf8")).toBe("{ damaged");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 360, height: 700 }, hasTouch: true });

  test("the name and note can be changed", async ({ page }) => {
    await page.getByRole("button", { name: /Invented other ride/ }).tap();
    await page.getByRole("button", { name: "Name and note" }).tap();
    await page.getByRole("textbox", { name: "Name" }).fill("Seaside");
    await page.screenshot({ path: test.info().outputPath("phone.png") });
    await page.getByRole("button", { name: "Save" }).tap();
    await expect(page.getByRole("heading", { name: "Seaside" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
