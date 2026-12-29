import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Disclosure } from "./Disclosure";

test("shows its content only while open, and says which it is", async () => {
  function Example() {
    const [open, setOpen] = useState(false);
    return (
      <Disclosure title="More" open={open} onOpenChange={setOpen}>
        Inside
      </Disclosure>
    );
  }
  render(<Example />);
  const button = screen.getByRole("button", { name: "More" });
  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("Inside")).not.toBeInTheDocument();

  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  expect(button).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Inside")).toBeInTheDocument();
  await userEvent.click(button);
  expect(screen.queryByText("Inside")).not.toBeInTheDocument();
});
