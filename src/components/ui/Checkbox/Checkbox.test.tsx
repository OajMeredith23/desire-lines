import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "./Checkbox";

test("toggles from its label", async () => {
  const onCheckedChange = jest.fn();
  render(<Checkbox label="Private" checked={false} onCheckedChange={onCheckedChange} />);
  await userEvent.click(screen.getByText("Private"));
  expect(onCheckedChange).toHaveBeenCalledWith(true);
});
