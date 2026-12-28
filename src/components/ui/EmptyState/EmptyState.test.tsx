import { render, screen } from "@testing-library/react";
import { EmptyState } from "./EmptyState";

test("shows the message and action", () => {
  render(
    <EmptyState
      title="Nothing here"
      description="Try again"
      action={<button>Go</button>}
    />,
  );
  expect(screen.getByText("Nothing here")).toBeInTheDocument();
  expect(screen.getByText("Try again")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Go" })).toBeInTheDocument();
});
