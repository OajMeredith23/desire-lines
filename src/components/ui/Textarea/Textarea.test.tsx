import { render, screen } from "@testing-library/react";
import { Textarea } from "./Textarea";

test("ties the label and hint to the field", () => {
  render(<Textarea label="Note" hint="A line or two" />);
  expect(screen.getByRole("textbox", { name: "Note" })).toHaveAccessibleDescription(
    "A line or two",
  );
});
