import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { idFilter } from "../routeLayers";
import { BLANK_STYLE } from "../mapConfig";
import { RouteMap } from "./RouteMap";

// jsdom has no WebGL. Playwright covers real drawing and clicking.
type Handler = (event?: unknown) => void;
const handlers: Record<string, Handler> = {};
const source = { setData: jest.fn() };
const mockMap = {
  on: (name: string, handler: Handler) => void (handlers[name] = handler),
  addSource: jest.fn(),
  addLayer: jest.fn(),
  getLayer: () => ({}),
  getSource: () => source,
  getCanvas: () => document.createElement("canvas"),
  queryRenderedFeatures: jest.fn(),
  unproject: jest.fn(),
  setFilter: jest.fn(),
  setPaintProperty: jest.fn(),
  setStyle: jest.fn(),
  fitBounds: jest.fn(),
  zoomIn: jest.fn(),
  zoomOut: jest.fn(),
  remove: jest.fn(),
};
jest.mock(
  "maplibre-gl",
  () => ({ setWorkerUrl: jest.fn(), Map: jest.fn(() => mockMap) }),
  { virtual: true },
);

beforeEach(() => jest.clearAllMocks());

async function renderMap(props = {}) {
  const view = render(
    <RouteMap routes={fixtureRoutes} activities={fixtureActivities} {...props} />,
  );
  await waitFor(() => expect(handlers["style.load"]).toBeDefined());
  return view;
}

test("draws the routes once the style loads, then updates when they change", async () => {
  const { rerender } = await renderMap();
  act(() => handlers["style.load"]());
  expect(mockMap.addSource).toHaveBeenCalledWith("routes", expect.anything());
  rerender(
    <RouteMap routes={fixtureRoutes.slice(0, 1)} activities={fixtureActivities} />,
  );
  // Without the calls for the place and spot, which are empty here.
  const drawn = source.setData.mock.calls
    .map(([data]) => data.features.length)
    .filter(Boolean);
  // The one route, then each of its activities.
  expect(drawn.slice(-2)).toEqual([1, fixtureRoutes[0].activityIds.length]);
});

const click = (metresToEdge: number) => ({
  point: { x: 1, y: 1 },
  lngLat: { lng: -3.2, lat: 55.9, distanceTo: () => metresToEdge },
});

test("clicking reports the route and area, or null for the background", async () => {
  const onSelect = jest.fn();
  await renderMap({ onSelect });
  mockMap.queryRenderedFeatures.mockReturnValueOnce([
    { properties: { id: "seat-loop" } },
  ]);
  act(() => handlers.click(click(80)));
  expect(onSelect).toHaveBeenLastCalledWith("seat-loop", {
    centre: [-3.2, 55.9],
    radius: 80,
  });
  mockMap.queryRenderedFeatures.mockReturnValueOnce([]);
  act(() => handlers.click(click(2)));
  expect(onSelect).toHaveBeenLastCalledWith(null, {
    centre: [-3.2, 55.9],
    radius: 25,
  });
});

test("moves to a selected route, but stays put for a clicked place", async () => {
  const { rerender } = await renderMap();
  mockMap.fitBounds.mockClear();
  const place = { centre: [-3.2, 55.9] as [number, number], radius: 25 };
  const selectedIds = ["seat-loop"];
  rerender(
    <RouteMap
      routes={fixtureRoutes}
      activities={fixtureActivities}
      selectedIds={selectedIds}
      place={place}
    />,
  );
  expect(mockMap.fitBounds).not.toHaveBeenCalled();
  rerender(
    <RouteMap
      routes={fixtureRoutes}
      activities={fixtureActivities}
      selectedIds={selectedIds}
    />,
  );
  expect(mockMap.fitBounds).toHaveBeenCalledTimes(1);
});

test("hovering picks out one of several selected routes, but not the only one", async () => {
  const { rerender } = await renderMap();
  act(() => handlers["style.load"]());
  const hovered = () =>
    mockMap.setFilter.mock.calls.findLast(([layer]) => layer === "routes-hover")?.[1];
  const both = ["seat-loop", "water-of-leith"];
  rerender(
    <RouteMap
      routes={fixtureRoutes}
      activities={fixtureActivities}
      selectedIds={both}
      hoveredId="seat-loop"
    />,
  );
  expect(hovered()).toEqual(idFilter(["seat-loop"]));
  rerender(
    <RouteMap
      routes={fixtureRoutes}
      activities={fixtureActivities}
      selectedIds={["seat-loop"]}
      hoveredId="seat-loop"
    />,
  );
  expect(hovered()).toEqual(idFilter([]));
});

test("puts a dot at a spot, and takes it away again", async () => {
  const { rerender } = await renderMap();
  act(() => handlers["style.load"]());
  const show = (spot: [number, number] | null) =>
    rerender(
      <RouteMap routes={fixtureRoutes} activities={fixtureActivities} spot={spot} />,
    );
  show([-3.158, 55.953]);
  expect(source.setData.mock.lastCall[0].features).toMatchObject([
    { geometry: { type: "Point", coordinates: [-3.158, 55.953] } },
  ]);
  show(null);
  expect(source.setData.mock.lastCall[0].features).toEqual([]);
});

test("falls back to a blank background when the basemap fails", async () => {
  await renderMap();
  act(() => handlers.error());
  expect(mockMap.setStyle).toHaveBeenCalledWith(BLANK_STYLE, { diff: false });
  expect(screen.getByRole("status")).toHaveTextContent("Your routes are still shown");
});

test("ignores tile errors after the style has loaded", async () => {
  await renderMap();
  act(() => handlers["style.load"]());
  act(() => handlers.error());
  expect(mockMap.setStyle).not.toHaveBeenCalled();
});

test("controls move the map, and unmounting removes it", async () => {
  const { unmount } = await renderMap();
  await userEvent.click(screen.getByRole("button", { name: "Zoom in" }));
  expect(mockMap.zoomIn).toHaveBeenCalled();
  unmount();
  expect(mockMap.remove).toHaveBeenCalled();
});
