import { render, screen } from "@testing-library/react";
import { MapLegend } from "./MapLegend";

test("explains the brightness of the lines", () => {
  render(<MapLegend />);
  expect(screen.getByText("Brighter where you go more often")).toBeInTheDocument();
});
