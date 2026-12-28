import { render, screen } from "@testing-library/react";
import { Spinner } from "./Spinner";

test("announces its label", () => {
  render(<Spinner label="Loading routes" />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading routes");
});

test("is silent without a label", () => {
  render(<Spinner />);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});
