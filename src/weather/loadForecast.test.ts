/** @jest-environment node */
import { fixtureActivities } from "@/fixtures/routes";
import { loadForecast } from "./loadForecast";

const store = { readRoutes: async () => ({ activities: fixtureActivities, routes: [] }) };
const MINUTE = 60_000;

test("asks nobody before there are rides", async () => {
  const ask = jest.fn();
  expect(await loadForecast({ readRoutes: async () => null }, ask)).toBeNull();
  expect(ask).not.toHaveBeenCalled();
});

test("tries again after a failure, then keeps an answer for half an hour", async () => {
  const ask = jest.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue([]);
  await expect(loadForecast(store, ask, 0)).rejects.toThrow("down");
  expect(await loadForecast(store, ask, MINUTE)).toEqual([]);
  expect(await loadForecast(store, ask, 30 * MINUTE)).toEqual([]);
  expect(ask).toHaveBeenCalledTimes(2);
  await loadForecast(store, ask, 31 * MINUTE);
  expect(ask).toHaveBeenCalledTimes(3);
});
