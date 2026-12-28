import { DEFAULT_GOAL, formatGoal, goalOf } from "./rideGoal";

test("describes a goal in as few words as possible", () => {
  expect(formatGoal(DEFAULT_GOAL)).toBe("2h");
  expect(formatGoal(goalOf("time", 4500))).toBe("1h 15m");
  expect(formatGoal(goalOf("time", 1800))).toBe("30m");
  expect(formatGoal(goalOf("time", 14_400))).toBe("4h or more");
  expect(formatGoal(goalOf("distance", 50_000))).toBe("50 km");
  expect(formatGoal(goalOf("distance", 100_000))).toBe("100 km or more");
});

test("stays within what can be chosen", () => {
  expect(goalOf("time", 0).amount).toBe(1800);
  expect(goalOf("time", 99_999)).toEqual({
    measure: "time",
    amount: 14_400,
    orMore: true,
  });
});
