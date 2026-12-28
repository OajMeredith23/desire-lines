import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NO_DETAILS, withDetails } from "@/domain/routeDetails";
import type { Activity, Route } from "@/domain/types";
import { DEFAULT_CHOICE } from "./rideChoice";
import { RideIdeas, type RideIdeasProps } from "./RideIdeas";

/** Invented routes of two hours, each in its own direction. */
function invent(total: number): { routes: Route[]; activities: Activity[] } {
  const activities = Array.from({ length: total }, (_, i): Activity => {
    const angle = (i / total) * 2 * Math.PI;
    return {
      id: `ride-${i}`,
      source: "garmin",
      sourceUrl: "",
      name: `Route ${i + 1}`,
      startedAt: `2026-05-0${i + 1}T09:00:00`,
      distance: 40_000,
      duration: 7200,
      elevationGain: 100,
      tags: [],
      geometry: [
        [-3.2, 55.9],
        [-3.2 + 0.3 * Math.sin(angle), 55.9 + 0.2 * Math.cos(angle)],
      ],
    };
  });
  const routes = activities.map(({ id, name, geometry }) => ({
    id: `route-${id}`,
    name,
    geometry,
    activityIds: [id],
  }));
  return { routes, activities };
}

function setUp(
  data: Pick<RideIdeasProps, "routes" | "activities">,
  autoFocusId?: string,
) {
  function Example() {
    const [page, setPage] = useState(0);
    const [choice, setChoice] = useState(DEFAULT_CHOICE);
    return (
      <RideIdeas
        {...data}
        page={page}
        onPageChange={setPage}
        choice={choice}
        onChoiceChange={setChoice}
        onOpen={jest.fn()}
        onClose={jest.fn()}
        autoFocusId={autoFocusId}
      />
    );
  }
  render(<Example />);
}

const names = () =>
  screen.getAllByRole("article").map((card) => card.querySelector("button")!.textContent);

test("works through every match, then says there are no more", async () => {
  setUp(invent(5));
  expect(screen.getByRole("heading", { name: "Where shall I ride?" })).toHaveFocus();
  expect(names()).toEqual(["Route 1", "Route 2", "Route 3"]);
  expect(screen.queryByText(/There are no more/)).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Show me others" }));
  expect(names()).toEqual(["Route 4", "Route 5"]);
  expect(screen.getByText("There are no more routes for 2h.")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Ideas for 2h" })).toHaveFocus();

  await userEvent.click(screen.getByRole("button", { name: "Back to the first three" }));
  expect(names()).toEqual(["Route 1", "Route 2", "Route 3"]);
});

test("explains when it can only offer the nearest", async () => {
  setUp(invent(2));
  await userEvent.click(screen.getByRole("button", { name: "4h or more" }));
  expect(screen.getByText(/No routes match, so here are the nearest/)).toBeVisible();
  expect(screen.getAllByText("A bit shorter: 2h 0m")).toHaveLength(2);
});

test("returns focus to the route that was opened", () => {
  setUp(invent(3), "route-ride-1");
  expect(screen.getByRole("button", { name: "Route 2" })).toHaveFocus();
});

test("can show only gravel routes", async () => {
  const { routes, activities } = invent(3);
  const marked = withDetails(routes[1], { ...NO_DETAILS, surface: "gravel" });
  setUp({ routes: [routes[0], marked, routes[2]], activities });
  await userEvent.click(screen.getByRole("button", { name: "Gravel" }));
  expect(names()).toEqual(["Route 2"]);
  expect(screen.getByText("1 gravel route matches.")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Road" }));
  // The others are unmarked.
  expect(screen.getByText("No road routes to suggest")).toBeInTheDocument();
});

test("says how to mark a route when none are gravel", async () => {
  setUp(invent(2));
  await userEvent.click(screen.getByRole("button", { name: "Gravel" }));
  expect(screen.getByText("No gravel routes to suggest")).toBeInTheDocument();
  expect(screen.getByText(/mark it as gravel/)).toBeInTheDocument();
});

test("explains when every route is hidden", () => {
  const { routes, activities } = invent(2);
  const hidden = routes.map((route) =>
    withDetails(route, { ...NO_DETAILS, hidden: true }),
  );
  setUp({ routes: hidden, activities });
  expect(screen.getByText("No routes to suggest")).toBeInTheDocument();
});
