import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppShell } from "./AppShell";

test.each([true, false])("toggles the panel when open is %s", async (open) => {
  const onPanelOpenChange = jest.fn();
  render(
    <AppShell panel="Panel" panelOpen={open} onPanelOpenChange={onPanelOpenChange}>
      Map
    </AppShell>,
  );
  await userEvent.click(screen.getByRole("button", { expanded: open }));
  expect(onPanelOpenChange).toHaveBeenCalledWith(!open);
});
