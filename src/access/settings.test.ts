import { accessProblem } from "./settings";

test("needs a passcode, unless only this computer can open the app", () => {
  expect(accessProblem({})).toMatch(/Set DESIRE_LINES_PASSCODE/);
  expect(accessProblem({ DESIRE_LINES_PASSCODE: "" })).toMatch(/Set/);
  expect(accessProblem({ DESIRE_LINES_LOCAL_ONLY: "1" })).toBeUndefined();
  expect(accessProblem({ DESIRE_LINES_PASSCODE: "invented" })).toBeUndefined();
});

test("a passcode that is too short is refused, and never repeated in the message", () => {
  const problem = accessProblem({
    DESIRE_LINES_PASSCODE: "4821",
    DESIRE_LINES_LOCAL_ONLY: "1",
  });
  expect(problem).toMatch(/at least 6 characters/);
  expect(problem).not.toContain("4821");
});
