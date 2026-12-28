import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Slider } from "./Slider";

test("each handle moves its own end of the range", async () => {
  const onValueChange = jest.fn();
  render(
    <Slider
      label="Distance"
      min={0}
      max={100}
      value={[10, 60]}
      formatValue={(v) => `${v} km`}
      onValueChange={onValueChange}
    />,
  );
  const minimum = screen.getByRole("slider", { name: "Minimum distance" });
  expect(minimum).toHaveAttribute("aria-valuetext", "10 km");
  minimum.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(onValueChange).toHaveBeenLastCalledWith([11, 60]);
  screen.getByRole("slider", { name: "Maximum distance" }).focus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(onValueChange).toHaveBeenLastCalledWith([10, 59]);
});
