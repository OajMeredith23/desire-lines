import { expect, type Page } from "@playwright/test";
import { boundsOf } from "@/components/map/routeLayers";
import type { Position, Route } from "@/domain/types";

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

/** Where a position is on screen while the map still shows all of `routes`. */
export async function pointOnMap(
  page: Page,
  routes: readonly Route[],
  position: Position,
) {
  const box = (await page.locator(".maplibregl-canvas").boundingBox())!;
  // Matches the padding in RouteMap.
  const [top, right, bottom, left] = [72, 72, 48, 48];
  const project = ([lng, lat]: Position) => ({
    x: (lng * Math.PI) / 180,
    y: -Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)),
  });
  const [southWest, northEast] = boundsOf(routes)!.map(project);
  const [width, height] = [box.width - left - right, box.height - top - bottom];
  const scale = Math.min(
    width / (northEast.x - southWest.x),
    height / (southWest.y - northEast.y),
  );
  const { x, y } = project(position);
  return {
    x: box.x + left + width / 2 + (x - (southWest.x + northEast.x) / 2) * scale,
    y: box.y + top + height / 2 + (y - (southWest.y + northEast.y) / 2) * scale,
  };
}

/** Whether the screen shows this exact colour within `reach` pixels of a point. */
export async function colourNear(
  page: Page,
  { x, y }: { x: number; y: number },
  rgb: [number, number, number],
  reach = 40,
): Promise<boolean> {
  const png = await page.screenshot({
    clip: { x: x - reach, y: y - reach, width: 2 * reach, height: 2 * reach },
  });
  return page.evaluate(
    async ([base64, [r, g, b]]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext("2d")!;
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, image.width, image.height);
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] === r && data[i + 1] === g && data[i + 2] === b) return true;
      }
      return false;
    },
    [png.toString("base64"), rgb] as const,
  );
}
