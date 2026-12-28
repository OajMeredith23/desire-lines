import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tooltip } from "./Tooltip";

test("appears on keyboard focus and describes its trigger", async () => {
  render(
    <Tooltip content="Fits every route">
      <button>Show all</button>
    </Tooltip>,
  );
  await userEvent.tab();
  expect(await screen.findByRole("tooltip")).toHaveTextContent("Fits every route");
  expect(screen.getByRole("button")).toHaveAccessibleDescription("Fits every route");
});
