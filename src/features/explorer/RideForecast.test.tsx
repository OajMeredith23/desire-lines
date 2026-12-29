import { act, render, screen } from "@testing-library/react";
import { FORECAST_NOON, fixtureForecast } from "@/fixtures/forecast";
import { RideForecast } from "./RideForecast";

const MINUTE = 60_000;
const answer = (ok: boolean) => ({
  ok,
  status: ok ? 200 : 502,
  json: async () => fixtureForecast,
});
const ask = jest.fn();
const realFetch = global.fetch;

beforeEach(() => {
  jest.useFakeTimers({ now: FORECAST_NOON });
  ask.mockReset();
  global.fetch = ask;
});
afterEach(() => {
  jest.useRealTimers();
  global.fetch = realFetch;
});
const wait = (milliseconds: number) =>
  act(() => jest.advanceTimersByTimeAsync(milliseconds));

test("asks for nothing while closed", async () => {
  const onOpenChange = jest.fn();
  render(<RideForecast open={false} onOpenChange={onOpenChange} />);
  await wait(31 * MINUTE);
  expect(ask).not.toHaveBeenCalled();
  act(() => screen.getByRole("button", { name: "Forecast" }).click());
  expect(onOpenChange).toHaveBeenCalledWith(true);
});

test("explains a failure, and can try again", async () => {
  ask.mockResolvedValueOnce(answer(false)).mockResolvedValue(answer(true));
  render(<RideForecast open onOpenChange={jest.fn()} />);
  expect(screen.getByText("Loading the forecast")).toBeInTheDocument();
  await wait(0);
  expect(screen.getByRole("alert")).toHaveTextContent("could not be loaded");
  act(() => screen.getByRole("button", { name: "Try again" }).click());
  await wait(0);
  expect(screen.getByText("Sunset in 6 hours")).toBeInTheDocument();
});

test("counts down, asks again after half an hour and survives a failure then", async () => {
  ask.mockResolvedValueOnce(answer(true)).mockResolvedValue(answer(false));
  render(<RideForecast open onOpenChange={jest.fn()} />);
  await wait(0);
  await wait(20 * MINUTE);
  expect(screen.getByText("Sunset in 5 hours 40 minutes")).toBeInTheDocument();
  expect(ask).toHaveBeenCalledTimes(1);
  await wait(11 * MINUTE);
  expect(ask).toHaveBeenCalledTimes(2);
  expect(screen.getByText("Sunset in 5 hours 29 minutes")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
