import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IconButton } from "./IconButton";

test("is named by its label", async () => {
  const onClick = jest.fn();
  render(<IconButton label="Close" icon={<svg />} onClick={onClick} />);
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(onClick).toHaveBeenCalled();
});
