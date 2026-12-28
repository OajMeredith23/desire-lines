import { render } from "@testing-library/react";
import type { Position } from "@/domain/types";
import { RouteThumbnail } from "./RouteThumbnail";

function draw(geometry: Position[]) {
  const { container } = render(<RouteThumbnail geometry={geometry} />);
  const points = container.querySelector("polyline")?.getAttribute("points");
  return points?.split(" ").map((point) => point.split(",").map(Number));
}

test("fits the route in the drawing, north up and the right shape", () => {
  // About as wide as it is tall on the ground at this latitude.
  const points = draw([
    [-3.2, 55.9],
    [-3.2, 55.956],
    [-3.1, 55.956],
  ])!;
  const [start, corner, end] = points;
  expect(corner[1]).toBeLessThan(start[1]);
  expect(end[0]).toBeGreaterThan(corner[0]);
  expect(end[0] - corner[0]).toBeCloseTo(start[1] - corner[1], -1);
  for (const value of points.flat()) {
    expect(value).toBeGreaterThanOrEqual(8);
    expect(value).toBeLessThanOrEqual(92);
  }
});

test("leaves out points too close together to see", () => {
  const path = Array.from({ length: 5000 }, (_, i): Position => [-3.2 + i * 1e-5, 55.9]);
  expect(draw(path)!.length).toBeLessThan(200);
});

test("copes with a single point and with none", () => {
  expect(draw([[-3.2, 55.9]])).toEqual([[50, 50]]);
  expect(draw([])).toBeUndefined();
});
