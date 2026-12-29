import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pointAlong } from "@/domain/pointAlong";
import { fixtureRoutes } from "@/fixtures/routes";
import { blankBasemap, colourNear, coloursOnMap, mapReady, pointOnMap } from "./helpers";

test.beforeEach(async ({ page }) => {
  await blankBasemap(page);
  await page.clock.setFixedTime("2026-06-15T12:00:00Z");
  await page.goto("/");
  await mapReady(page);
});

test("starts with every route and no page errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.reload();
  await mapReady(page);
  await expect(page.getByRole("status")).toHaveText("9 routes, 24 activities");
  await expect.poll(() => coloursOnMap(page)).toBeGreaterThan(5);
  expect(errors).toEqual([]);
});

test("filters by date, distance and tag, then clears", async ({ page }) => {
  const status = page.getByRole("status");
  await page.getByRole("button", { name: "Dates: Any time" }).click();
  await page.getByRole("button", { name: "Last year" }).click();
  await expect(status).toHaveText("7 routes, 8 activities");

  await page.getByRole("button", { name: "Long", exact: true }).click();
  await expect(status).toHaveText("2 routes, 2 activities");

  await page.getByRole("button", { name: /^Distance/ }).click();
  await page.getByRole("slider", { name: "Minimum distance" }).press("PageUp");
  await page.getByRole("slider", { name: "Minimum distance" }).press("PageUp");
  await page.getByRole("slider", { name: "Minimum distance" }).press("PageUp");
  await page.keyboard.press("Escape");
  await expect(status).toHaveText("1 route, 1 activity");
  await expect(page.getByRole("button", { name: /East Lothian coast/ })).toBeVisible();

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(status).toHaveText("9 routes, 24 activities");
});

test("selecting a route shows its activities with source links", async ({ page }) => {
  await page.getByRole("button", { name: /Pentlands loop/ }).click();
  await expect(page.getByRole("heading", { name: "Pentlands loop" })).toBeFocused();
  const links = page.getByRole("link", { name: /^View on Strava/ });
  await expect(links).toHaveCount(3);
  await expect(links.first()).toHaveAttribute(
    "href",
    "https://www.strava.com/activities/pentland-ride-1",
  );
});

test("a route shows its elevation, read out by mouse or keyboard", async ({ page }) => {
  await page.getByRole("button", { name: /Pentlands loop/ }).click();
  const graph = page.getByRole("figure");
  await expect(graph).toContainText("One main climb of 520 m");
  const slider = graph.getByRole("slider", { name: "Distance along the route" });
  // Half way round, on the map as it is once it has moved to this route.
  const route = fixtureRoutes.find(({ name }) => name === "Pentlands loop")!;
  const halfWay = await pointOnMap(page, [route], pointAlong(route.geometry, 0.5));
  const dot = () => colourNear(page, halfWay, [27, 93, 191], 12);
  expect(await dot()).toBe(false);
  await slider.scrollIntoViewIfNeeded();
  await slider.hover();
  await expect(graph.getByText(/ m at 2[12]\.\d km$/)).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("elevation.png") });
  await expect.poll(dot).toBe(true);
  await page.mouse.move(0, 0);
  await expect(graph.getByText(/ m at /)).toBeHidden();
  await expect.poll(dot).toBe(false);

  await slider.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuetext", /^0\.4 km, 3\d m high$/);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  // Recorded without height.
  await page.getByRole("button", { name: "All routes", exact: true }).click();
  await page.getByRole("button", { name: /Cramond spin/ }).click();
  await expect(graph).toHaveCount(0);
});

test("clicking where routes meet lists every activity through that spot", async ({
  page,
}) => {
  // The canal commute crosses the Water of Leith ride here.
  const { x, y } = await pointOnMap(page, fixtureRoutes, [-3.25003, 55.92865]);
  const heading = page.getByRole("heading", { name: "8 activities through here" });
  await expect(async () => {
    await page.mouse.click(x, y);
    await expect(heading).toBeFocused({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
  await expect(page.getByText("On 2 routes")).toBeVisible();
  await expect(page.getByRole("link", { name: /^View on Strava/ })).toHaveCount(8);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  // The route ridden most recently is on top, so it is the one clicked. It stays in front of the other, on the map too.
  const cards = (name: string) =>
    page.getByRole("list", { name, exact: true }).getByRole("article");
  await expect(cards("This route").first()).toContainText("Morning commute");
  await expect(cards("Also through here").first()).toContainText("Longest one yet");
  const selected: [number, number, number] = [26, 26, 24];
  const onClicked = await pointOnMap(page, fixtureRoutes, [-3.191, 55.9467]);
  const onOther = await pointOnMap(page, fixtureRoutes, [-3.32, 55.9]);
  await expect.poll(() => colourNear(page, onClicked, selected, 12)).toBe(true);
  expect(await colourNear(page, onOther, selected, 12)).toBe(false);
  await page.screenshot({ path: test.info().outputPath("clicked.png") });

  // Hovering a card, or tabbing to its link, draws its route in the brand colour.
  const brand: [number, number, number] = [184, 19, 90];
  await page.mouse.move(0, 0);
  await expect.poll(() => colourNear(page, { x, y }, brand)).toBe(false);
  await page.getByRole("article").first().hover();
  await expect.poll(() => colourNear(page, { x, y }, brand)).toBe(true);
  await page.mouse.move(0, 0);
  await expect.poll(() => colourNear(page, { x, y }, brand)).toBe(false);
  await page.getByRole("article").last().getByRole("link").focus();
  await expect.poll(() => colourNear(page, { x, y }, brand)).toBe(true);
  await page.screenshot({ path: test.info().outputPath("hover.png") });

  // Opening an activity shows its route, and going back returns to the same card.
  const card = page.getByRole("article").nth(3).getByRole("button");
  await card.click();
  await expect(page.getByRole("heading", { level: 2 })).toBeFocused();
  await expect(page.getByText("Total distance")).toBeVisible();
  await page.getByRole("button", { name: "8 activities through here" }).click();
  await expect(heading).toBeVisible();
  await expect(card).toBeFocused();

  // Filters apply to the clicked spot as well.
  await page.getByRole("button", { name: "Long", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "2 activities through here" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "All routes", exact: true }).click();
  await expect(page.getByRole("list", { name: "Routes" })).toBeVisible();
});

test("the same journey works with only the keyboard", async ({ page }) => {
  const route = page.getByRole("button", { name: /Waterfront loop/ });
  for (let i = 0; i < 40; i++) {
    if (await route.evaluate((element) => element === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(route).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Waterfront loop" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(route).toBeFocused();
});

test("a filter that hides the selected route returns to the list", async ({ page }) => {
  await page.getByRole("button", { name: /Cramond spin/ }).click();
  await page.getByRole("button", { name: "Race", exact: true }).click();
  await expect(page.getByRole("list", { name: "Routes" })).toBeVisible();
});

test("has icons for browser tabs and phone home screens", async ({ page, request }) => {
  const icons = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');
  await expect(icons).toHaveCount(3);
  for (const icon of await icons.all()) {
    const response = await request.get((await icon.getAttribute("href"))!);
    expect(response.headers()["content-type"]).toMatch(/^image\//);
  }
});

test("remembers the chosen theme", async ({ page }) => {
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await mapReady(page);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("still shows routes when the basemap is unreachable", async ({ page }) => {
  await page.route("https://tiles.openfreemap.org/**", (route) => route.abort());
  await page.reload();
  await expect(page.getByText("The background map could not load")).toBeVisible();
  await mapReady(page);
  await expect.poll(() => coloursOnMap(page)).toBeGreaterThan(5);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`has no accessibility violations in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await mapReady(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test("the map attribution follows the dark theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  // --surface-raised in the dark theme.
  await expect(page.locator(".maplibregl-ctrl-attrib")).toHaveCSS(
    "background-color",
    "rgb(35, 35, 33)",
  );
});
