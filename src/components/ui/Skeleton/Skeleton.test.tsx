import { render, screen } from "@testing-library/react";
import { Skeleton } from "./Skeleton";

test("is hidden from screen readers", () => {
  render(<Skeleton className="h-4" />);
  expect(screen.getByTestId("skeleton")).toHaveAttribute("aria-hidden", "true");
});
