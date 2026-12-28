import { formatDay, formatDayRange, fromDay, toDay } from "./day";

test("converts to a Date and back", () => {
  expect(toDay(fromDay("2026-02-28"))).toBe("2026-02-28");
});

test("formats a day without shifting it between time zones", () => {
  expect(formatDay("2026-05-02")).toBe("2 May 2026");
});

test.each([
  [{}, "Any time"],
  [{ from: "2026-05-02" }, "From 2 May 2026"],
  [{ to: "2026-05-02" }, "Until 2 May 2026"],
  [{ from: "2026-05-02", to: "2026-05-02" }, "2 May 2026"],
  [{ from: "2026-05-02", to: "2026-06-01" }, "2 May 2026 – 1 Jun 2026"],
])("formats the range %j as %s", (range, expected) => {
  expect(formatDayRange(range)).toBe(expected);
});
