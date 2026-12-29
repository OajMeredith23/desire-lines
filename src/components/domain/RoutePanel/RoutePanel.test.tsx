import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { filterRoutes, NO_FILTERS } from "@/domain/filterRoutes";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { formatDistance } from "@/domain/format";
import { RoutePanel } from "./RoutePanel";

const matches = filterRoutes(fixtureRoutes, fixtureActivities, NO_FILTERS);

test("leaves the elevation graph out when there are no heights", () => {
  const [match] = matches;
  const { rerender } = render(<RoutePanel match={match} onBack={jest.fn()} />);
  expect(screen.getByRole("figure")).toHaveTextContent("Elevation");
  const without = { ...match, route: { ...match.route, profile: undefined } };
  rerender(<RoutePanel match={without} onBack={jest.fn()} />);
  expect(screen.queryByRole("figure")).not.toBeInTheDocument();
  expect(screen.queryByText("Elevation")).not.toBeInTheDocument();
});

test("moving to another route replaces its controls and its graph", () => {
  const log = jest.spyOn(console, "error").mockImplementation(() => {});
  const [first, second] = matches;
  const show = (match: typeof first) => (
    <RoutePanel match={match} onBack={jest.fn()} onSaveDetails={jest.fn()} />
  );
  const { rerender } = render(show(first));
  rerender(show(second));
  expect(screen.getAllByRole("figure")).toHaveLength(1);
  expect(screen.getAllByRole("button", { name: "Favourite" })).toHaveLength(1);
  // React warns here when two parts of the panel could be mistaken for each other.
  expect(log).not.toHaveBeenCalled();
  log.mockRestore();
});

test("reports the place being read out, and when that ends", () => {
  const match = matches.find(({ route }) => route.name === "Water of Leith")!;
  const onSpot = jest.fn();
  const { unmount } = render(
    <RoutePanel match={match} onBack={jest.fn()} onSpot={onSpot} />,
  );
  const slider = screen.getByRole("slider");
  fireEvent.change(slider, { target: { value: slider.getAttribute("max") } });
  const [lng, lat] = onSpot.mock.lastCall[0];
  expect(lng).toBeCloseTo(-3.35, 2);
  expect(lat).toBeCloseTo(55.888, 2);
  unmount();
  expect(onSpot).toHaveBeenLastCalledWith(null);
});

test("offers a download only when there is one", () => {
  const [match] = matches;
  const { rerender } = render(<RoutePanel match={match} onBack={jest.fn()} />);
  expect(screen.queryByRole("link", { name: "Download GPX" })).not.toBeInTheDocument();
  rerender(<RoutePanel match={match} onBack={jest.fn()} gpxUrl="/routes/a/gpx" />);
  expect(screen.getByRole("link", { name: "Download GPX" })).toHaveAttribute(
    "href",
    "/routes/a/gpx",
  );
});

test("focuses the route name, totals its activities and goes back", async () => {
  const [match] = matches;
  const onBack = jest.fn();
  render(<RoutePanel match={match} onBack={onBack} />);
  expect(screen.getByRole("heading", { name: match.route.name })).toHaveFocus();
  const total = match.activities.reduce((sum, a) => sum + a.distance, 0);
  expect(screen.getByText(formatDistance(total))).toBeInTheDocument();
  expect(screen.getAllByRole("article")).toHaveLength(match.activities.length);
  await userEvent.click(screen.getByRole("button", { name: "All routes" }));
  expect(onBack).toHaveBeenCalled();
});
