import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TagFilter } from "./TagFilter";

test("adds and removes tags", async () => {
  const onValueChange = jest.fn();
  render(<TagFilter value={["race"]} onValueChange={onValueChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Commute" }));
  expect(onValueChange).toHaveBeenLastCalledWith(["commute", "race"]);
  await userEvent.click(screen.getByRole("button", { name: "Race" }));
  expect(onValueChange).toHaveBeenLastCalledWith([]);
});
