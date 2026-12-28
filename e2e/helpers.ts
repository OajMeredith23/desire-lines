import { expect, type Page } from "@playwright/test";

/** Replaces the online basemap with an empty one, so tests need no network. */
export async function blankBasemap(page: Page) {
  await page.route("https://tiles.openfreemap.org/**", (route) =>
    route.fulfill({ json: { version: 8, sources: {}, layers: [] } }),
  );
}

/** Waits until the map has loaded, fills its container and has drawn something. */
export async function mapReady(page: Page) {
  const map = page.getByRole("region", { name: "Map of routes" });
  await expect(map).toHaveAttribute("data-map-ready", "true");
  const outer = (await map.boundingBox())!;
  await expect
    .poll(async () => (await map.locator("canvas").boundingBox())?.height)
    .toBeCloseTo(outer.height, 0);
}

/** The number of distinct colours on the map. One means nothing was drawn. */
export async function coloursOnMap(page: Page): Promise<number> {
  const png = await page.locator(".maplibregl-canvas").screenshot();
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    // The lower half, below the legend and the controls.
    const half = Math.floor(image.height / 2);
    const { data } = context.getImageData(0, half, image.width, half);
    return new Set(new Uint32Array(data.buffer)).size;
  }, png.toString("base64"));
}
