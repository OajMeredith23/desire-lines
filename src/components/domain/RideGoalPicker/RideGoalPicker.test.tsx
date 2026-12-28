import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DEFAULT_GOAL } from "@/domain/rideGoal";
import type { RideGoal } from "@/domain/suggestRoutes";
import { RideGoalPicker } from "./RideGoalPicker";

function setUp() {
  const onValueChange = jest.fn();
  function Example() {
    const [value, setValue] = useState<RideGoal>(DEFAULT_GOAL);
    return (
      <RideGoalPicker
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
          setValue(next);
        }}
      />
    );
  }
  render(<Example />);
  const press = (name: string | RegExp) =>
    userEvent.click(screen.getByRole("button", { name }));
  return { onValueChange, press };
}

test("offers quick choices, and the largest has no upper limit", async () => {
  const { onValueChange, press } = setUp();
  expect(screen.getByRole("button", { name: "2h" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await press("4h or more");
  expect(onValueChange).toHaveBeenLastCalledWith({
    measure: "time",
    amount: 14_400,
    orMore: true,
  });
  expect(screen.getByRole("button", { name: "More time" })).toBeDisabled();
});

test("adjusts the time in quarter hours", async () => {
  const { press } = setUp();
  await press("More time");
  expect(screen.getByRole("status")).toHaveTextContent("2h 15m");
  expect(screen.getByRole("button", { name: "2h" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await press("Less time");
  await press("Less time");
  expect(screen.getByRole("status")).toHaveTextContent("1h 45m");
});

test("switching to distance starts from a similar choice", async () => {
  const { onValueChange, press } = setUp();
  await press("Distance");
  expect(onValueChange).toHaveBeenLastCalledWith({
    measure: "distance",
    amount: 50_000,
    orMore: false,
  });
  await press("Longer");
  expect(screen.getByRole("status")).toHaveTextContent("55 km");
});
