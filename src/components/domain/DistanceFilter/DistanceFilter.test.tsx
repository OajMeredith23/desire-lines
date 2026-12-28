import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DistanceFilter } from "./DistanceFilter";

async function press(
  value: readonly [number, number] | null,
  key: string,
  handle: string,
) {
  const onValueChange = jest.fn();
  render(<DistanceFilter value={value} longest={42_195} onValueChange={onValueChange} />);
  await userEvent.click(screen.getByRole("button", { name: /^Distance/ }));
  screen.getByRole("slider", { name: handle }).focus();
  await userEvent.keyboard(key);
  return onValueChange;
}

test("reports a range in metres, up to the longest activity rounded up", async () => {
  expect(await press(null, "{ArrowRight}", "Minimum distance")).toHaveBeenCalledWith([
    1000, 43_000,
  ]);
});

test("reports null when the range covers everything", async () => {
  expect(
    await press([1000, 43_000], "{ArrowLeft}", "Minimum distance"),
  ).toHaveBeenCalledWith(null);
});
