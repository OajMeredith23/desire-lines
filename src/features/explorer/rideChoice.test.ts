import { goalOf } from "@/domain/rideGoal";
import { DEFAULT_CHOICE, readChoice, saveChoice, type RideChoice } from "./rideChoice";

beforeEach(() => localStorage.clear());

test("remembers the last choice", () => {
  expect(readChoice()).toEqual(DEFAULT_CHOICE);
  const choice: RideChoice = {
    goal: goalOf("distance", 75_000),
    furtherAway: true,
    surface: "gravel",
  };
  saveChoice(choice);
  expect(readChoice()).toEqual(choice);
});

test.each(["not JSON", "{}", '{"goal":{"measure":"mood","amount":1}}', "null"])(
  "starts afresh when what was saved is %s",
  (saved) => {
    localStorage.setItem("ride-choice", saved);
    expect(readChoice()).toEqual(DEFAULT_CHOICE);
  },
);
