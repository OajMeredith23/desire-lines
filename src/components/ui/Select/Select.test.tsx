import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Select } from "./Select";

test("chooses an option with the keyboard", async () => {
  const onValueChange = jest.fn();
  render(
    <Select
      label="Units"
      value="km"
      options={[
        { value: "km", label: "Kilometres" },
        { value: "mi", label: "Miles" },
      ]}
      onValueChange={onValueChange}
    />,
  );
  screen.getByRole("combobox", { name: "Units" }).focus();
  await userEvent.keyboard("{Enter}{ArrowDown}{Enter}");
  expect(onValueChange).toHaveBeenCalledWith("mi");
});
