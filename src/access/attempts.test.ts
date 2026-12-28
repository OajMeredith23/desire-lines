import { createAttemptLimit } from "./attempts";

test("each wrong attempt after the fifth doubles the wait, up to five minutes", () => {
  let time = 0;
  const limit = createAttemptLimit(() => time);
  const waits = Array.from({ length: 14 }, () => {
    limit.failed();
    const wait = limit.wait();
    time += wait * 1000;
    expect(limit.wait()).toBe(0);
    return wait;
  });
  expect(waits).toEqual([0, 0, 0, 0, 2, 4, 8, 16, 32, 64, 128, 256, 300, 300]);
  limit.succeeded();
  limit.failed();
  expect(limit.wait()).toBe(0);
});
