import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fixtureRoutes } from "@/fixtures/routes";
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
  const view = render(<RouteMap routes={fixtureRoutes} {...props} />);
  await waitFor(() => expect(handlers["style.load"]).toBeDefined());
  return view;
}

test("draws the routes once the style loads, then updates when they change", async () => {
  const { rerender } = await renderMap();
  act(() => handlers["style.load"]());
  expect(mockMap.addSource).toHaveBeenCalledTimes(1);
  rerender(<RouteMap routes={fixtureRoutes.slice(0, 1)} />);
  expect(source.setData).toHaveBeenLastCalledWith(
    expect.objectContaining({ features: [expect.anything()] }),
  );
});

test("clicking reports the route, or null for the background", async () => {
  const onSelect = jest.fn();
  await renderMap({ onSelect });
  mockMap.queryRenderedFeatures.mockReturnValueOnce([{ properties: { id: "seat-run" } }]);
  act(() => handlers.click({ point: { x: 1, y: 1 } }));
  expect(onSelect).toHaveBeenLastCalledWith("seat-run");
  mockMap.queryRenderedFeatures.mockReturnValueOnce([]);
  act(() => handlers.click({ point: { x: 1, y: 1 } }));
  expect(onSelect).toHaveBeenLastCalledWith(null);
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
