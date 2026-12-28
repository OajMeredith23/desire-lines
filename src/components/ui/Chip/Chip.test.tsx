import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Chip } from "./Chip";

test.each([true, false])(
  "reports the opposite state when selected is %s",
  async (selected) => {
    const onSelectedChange = jest.fn();
    render(
      <Chip selected={selected} onSelectedChange={onSelectedChange}>
        Race
      </Chip>,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Race", pressed: selected }),
    );
    expect(onSelectedChange).toHaveBeenCalledWith(!selected);
  },
);
