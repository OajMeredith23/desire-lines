import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ErrorPage from "./error";

test("says how to recover and can try again", async () => {
  const retry = jest.fn();
  render(<ErrorPage error={new Error("private detail")} retry={retry} />);
  expect(screen.getByText(/Running the import again/)).toBeInTheDocument();
  expect(screen.queryByText(/private detail/)).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalled();
});
