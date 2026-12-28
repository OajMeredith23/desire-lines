import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DateRangeFilter } from "./DateRangeFilter";

beforeEach(() => jest.useFakeTimers({ now: new Date("2026-06-15T12:00:00Z") }));
afterEach(() => jest.useRealTimers());

test.each([
  ["Last 30 days", { from: "2026-05-17", to: "2026-06-15" }],
  ["This year", { from: "2026-01-01", to: "2026-06-15" }],
  ["Last year", { from: "2025-01-01", to: "2025-12-31" }],
])("%s gives the right days", async (name, expected) => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onValueChange = jest.fn();
  render(<DateRangeFilter value={{}} onValueChange={onValueChange} />);
  await user.click(screen.getByRole("button", { name: "Dates: Any time" }));
  await user.click(screen.getByRole("button", { name }));
  expect(onValueChange).toHaveBeenCalledWith(expected);
});
