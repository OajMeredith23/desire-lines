import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DEFAULT_GOAL, goalOf } from "@/domain/rideGoal";
import { NO_DETAILS, withDetails } from "@/domain/routeDetails";
import type { Suggestion } from "@/domain/suggestRoutes";
import type { ProfilePoint } from "@/domain/types";
import { fixtureRoutes } from "@/fixtures/routes";
import { IdeaCard } from "./IdeaCard";

const idea: Suggestion = {
  route: withDetails(fixtureRoutes[0], {
    ...NO_DETAILS,
    favourite: true,
    surface: "gravel",
    name: "Canal and back roads",
    note: "Great café at halfway",
  }),
  distance: 42_000,
  duration: 7260,
  elevationGain: 310,
  lastRidden: "2025-09-22T08:06:00",
  times: 6,
};

test("shows what helps to choose, and opens the route", async () => {
  const onOpen = jest.fn();
  render(<IdeaCard idea={idea} goal={DEFAULT_GOAL} onOpen={onOpen} />);
  for (const text of [
    "Favourite",
    "Gravel",
    "42.0 km",
    "2h 1m",
    "310 m",
    "22 Sept 2025",
    "6",
  ]) {
    expect(screen.getByText(text)).toBeInTheDocument();
  }
  expect(screen.getByText("Great café at halfway")).toBeInTheDocument();
  expect(screen.queryByText(/shorter|longer/)).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Canal and back roads" }));
  expect(onOpen).toHaveBeenCalled();
});

test("shows an elevation graph only when there are heights", () => {
  const show = (route: Suggestion["route"]) => (
    <IdeaCard idea={{ ...idea, route }} goal={DEFAULT_GOAL} onOpen={jest.fn()} />
  );
  const profile: ProfilePoint[] = [
    [0, 40],
    [5000, 240],
  ];
  const { rerender } = render(show({ ...idea.route, profile }));
  expect(screen.getByText(/One main climb of 200 m/)).toBeInTheDocument();
  rerender(show({ ...idea.route, profile: undefined }));
  expect(screen.queryByText(/climb/)).not.toBeInTheDocument();
});

test.each([
  ["A bit longer: 2h 40m", { duration: 9600, misses: "over" }, DEFAULT_GOAL],
  ["Much longer: 4h 0m", { duration: 14_400, misses: "over" }, DEFAULT_GOAL],
  ["A bit shorter: 1h 30m", { duration: 5400, misses: "under" }, DEFAULT_GOAL],
  ["A bit shorter: 42.0 km", { misses: "under" }, goalOf("distance", 50_000)],
] as const)("says %s when it misses the goal", (text, changes, goal) => {
  render(<IdeaCard idea={{ ...idea, ...changes }} goal={goal} onOpen={jest.fn()} />);
  expect(screen.getByText(text)).toBeInTheDocument();
});
