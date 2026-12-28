import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";

test("calls onClick, and does not submit forms by default", async () => {
  const onClick = jest.fn();
  render(<Button onClick={onClick}>Save</Button>);
  const button = screen.getByRole("button", { name: "Save" });
  await userEvent.click(button);
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(button).toHaveAttribute("type", "button");
});

test("while loading, stays focusable but ignores clicks", async () => {
  const onClick = jest.fn();
  render(
    <Button loading onClick={onClick}>
      Save
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Save" });
  await userEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
  expect(button).toHaveFocus();
  expect(button).toHaveAttribute("aria-busy", "true");
});

test("asChild styles the child instead of adding a button", () => {
  render(
    <Button asChild>
      <a href="/connect">Connect</a>
    </Button>,
  );
  expect(screen.getByRole("link", { name: "Connect" })).toHaveClass("inline-flex");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
