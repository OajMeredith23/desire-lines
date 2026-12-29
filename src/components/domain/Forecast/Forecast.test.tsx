import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FORECAST_NOON, fixtureForecast } from "@/fixtures/forecast";
import { Forecast } from "./Forecast";

const HOUR = 3_600_000;
const show = (hours: number) => (
  <Forecast forecast={fixtureForecast} now={FORECAST_NOON + hours * HOUR} />
);
const rows = () => screen.getAllByRole("row").slice(1);

test("counts down to sunset and leaves out hours that have passed", () => {
  const { rerender } = render(show(2 + 40 / 60));
  expect(screen.getByRole("tab", { name: "Today" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(screen.getByText("Sunset in 3 hours 20 minutes")).toBeInTheDocument();
  expect(rows()).toHaveLength(2);
  expect(rows()[0]).toHaveTextContent(
    "12–15drizzle60%, light6°18 Wfrom the west, gusts 35",
  );

  rerender(show(3.5));
  expect(screen.getByText("Sunset in 2 hours 30 minutes")).toBeInTheDocument();
  expect(rows()).toHaveLength(1);
});

test("starts on tomorrow when it is too late, with the sun's times", async () => {
  render(show(5.5));
  expect(screen.getByRole("tab", { name: "Tomorrow" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(screen.getByText("Sunrise 06:30")).toBeInTheDocument();
  expect(screen.getByText("Sunset 18:00")).toBeInTheDocument();
  expect(rows()).toHaveLength(4);
  expect(within(rows()[1]).getByText("-1°")).toBeInTheDocument();

  await userEvent.click(screen.getByRole("tab", { name: "Today" }));
  expect(screen.getByText("Sunset in 30 minutes")).toBeInTheDocument();
});

test("says when no daylight is left today", async () => {
  render(show(8));
  await userEvent.click(screen.getByRole("tab", { name: "Today" }));
  expect(screen.getByText("The sun set at 18:00")).toBeInTheDocument();
  expect(screen.getByText("No daylight is left to ride in.")).toBeInTheDocument();
});
