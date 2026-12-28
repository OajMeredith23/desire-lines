import { fireEvent, render, screen } from "@testing-library/react";
import type { ProfilePoint } from "@/domain/types";
import { ElevationGraph } from "./ElevationGraph";

const hill: ProfilePoint[] = [
  [0, 40],
  [5000, 240],
  [10_000, 40],
];

const drawnHeights = (container: HTMLElement) =>
  container
    .querySelector("polyline")!
    .getAttribute("points")!
    .split(" ")
    .map((point) => Number(point.split(",")[1]));

test("labels distance and height, and describes the climbs", () => {
  render(<ElevationGraph profile={hill} />);
  for (const label of ["0 m", "100 m", "200 m", "0 km", "5 km", "10 km"]) {
    expect(screen.getByText(label)).toBeInTheDocument();
  }
  expect(screen.getByRole("figure")).toHaveTextContent(
    "40 m to 240 m. One main climb of 200 m, from the start to 5.0 km.",
  );
});

test("reads out the height at any point by keyboard", () => {
  const onRead = jest.fn();
  render(<ElevationGraph profile={hill} onRead={onRead} />);
  const slider = screen.getByRole("slider", { name: "Distance along the route" });
  expect(screen.queryByText("at 2.5 km")).not.toBeInTheDocument();
  fireEvent.focus(slider);
  fireEvent.change(slider, { target: { value: "2500" } });
  expect(slider).toHaveAttribute("aria-valuetext", "2.5 km, 140 m high");
  expect(screen.getByText("at 2.5 km")).toBeInTheDocument();
  expect(onRead).toHaveBeenLastCalledWith(2500);
  fireEvent.blur(slider);
  expect(onRead).toHaveBeenLastCalledWith(null);
  expect(screen.queryByText("at 2.5 km")).not.toBeInTheDocument();
});

test("the small one has the same information for screen readers, and no controls", () => {
  const { container } = render(<ElevationGraph profile={hill} size="small" />);
  expect(container).toHaveTextContent("Height 40 m to 240 m. One main climb of 200 m");
  expect(screen.queryByRole("slider")).not.toBeInTheDocument();
});

test("a flat route is drawn flat", () => {
  const { container } = render(
    <ElevationGraph
      profile={[
        [0, 2],
        [5000, 10],
        [9000, 3],
      ]}
    />,
  );
  const heights = drawnHeights(container);
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(10);
});
