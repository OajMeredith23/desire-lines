import { render, screen } from "@testing-library/react";
import { Badge } from "./Badge";

test("shows its text", () => {
  render(<Badge tone="accent">Race</Badge>);
  expect(screen.getByText("Race")).toBeInTheDocument();
});
