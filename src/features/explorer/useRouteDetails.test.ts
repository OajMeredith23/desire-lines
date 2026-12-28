import { act, renderHook } from "@testing-library/react";
import { fixtureRoutes } from "@/fixtures/routes";
import { useRouteDetails } from "./useRouteDetails";

const loaded = fixtureRoutes.slice(0, 2);

test("shows a change before it is saved, and keeps it", async () => {
  let finish = () => {};
  const onSave = jest.fn(
    () => new Promise<undefined>((resolve) => (finish = () => resolve(undefined))),
  );
  const { result } = renderHook(() => useRouteDetails(loaded, onSave));
  let saving: Promise<unknown>;
  act(() => {
    saving = result.current.save(result.current.routes[0], { name: "Mine" });
  });
  expect(result.current.routes[0].name).toBe("Mine");
  expect(result.current.routes[1]).toBe(loaded[1]);
  await act(async () => {
    finish();
    await saving;
  });
  expect(result.current.routes[0].name).toBe("Mine");
});

test.each([
  ["a problem", async () => "Disk full"],
  ["no reply", () => Promise.reject(new Error("offline"))],
])("puts back only what failed after %s", async (_, fail) => {
  const onSave = jest
    .fn<Promise<string | undefined>, []>()
    .mockResolvedValueOnce(undefined)
    .mockImplementationOnce(fail);
  const { result } = renderHook(() => useRouteDetails(loaded, onSave));
  await act(() => result.current.save(result.current.routes[0], { favourite: true }));
  let problem: string | undefined;
  await act(async () => {
    problem = await result.current.save(result.current.routes[0], { name: "Mine" });
  });
  expect(problem).toBeTruthy();
  expect(result.current.routes[0].name).toBe(loaded[0].name);
  expect(result.current.routes[0].details?.favourite).toBe(true);
});
