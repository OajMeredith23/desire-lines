import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MapControls } from "./MapControls";

test("each button runs its own action", async () => {
  const actions = { onZoomIn: jest.fn(), onZoomOut: jest.fn(), onShowAll: jest.fn() };
  render(<MapControls {...actions} />);
  await userEvent.click(screen.getByRole("button", { name: "Zoom in" }));
  await userEvent.click(screen.getByRole("button", { name: "Zoom out" }));
  await userEvent.click(screen.getByRole("button", { name: "Show all routes" }));
  for (const action of Object.values(actions)) expect(action).toHaveBeenCalledTimes(1);
});
