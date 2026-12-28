import { fixtureActivities, fixtureRoutes } from "./routes";

test("every activity belongs to exactly one route", () => {
  const ids = fixtureRoutes.flatMap((route) => route.activityIds);
  expect([...ids].sort()).toEqual(fixtureActivities.map((a) => a.id).sort());
  expect(new Set(ids).size).toBe(ids.length);
});

test("distances are plausible", () => {
  for (const { distance } of fixtureActivities) {
    expect(distance).toBeGreaterThan(2_000);
    expect(distance).toBeLessThan(150_000);
  }
});
