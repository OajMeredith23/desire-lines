import { render, screen } from "@testing-library/react";
import { MapLegend } from "./MapLegend";

test("lists only the sports given", () => {
  render(<MapLegend sports={["ride", "hike"]} />);
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
    "Ride",
    "Hike",
  ]);
});
