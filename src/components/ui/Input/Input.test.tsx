import { render, screen } from "@testing-library/react";
import { Input } from "./Input";

test("connects the label and hint to the field", () => {
  render(<Input label="Name" hint="Only you see this" />);
  expect(screen.getByLabelText("Name")).toHaveAccessibleDescription("Only you see this");
});

test("an error replaces the hint and marks the field invalid", () => {
  render(<Input label="Name" hint="Only you see this" error="Enter a name" />);
  const input = screen.getByLabelText("Name");
  expect(input).toBeInvalid();
  expect(input).toHaveAccessibleDescription("Enter a name");
});
