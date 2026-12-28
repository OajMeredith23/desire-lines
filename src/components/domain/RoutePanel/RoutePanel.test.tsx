import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { filterRoutes, NO_FILTERS } from "@/domain/filterRoutes";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { formatDistance } from "@/domain/format";
import { RoutePanel } from "./RoutePanel";

const matches = filterRoutes(fixtureRoutes, fixtureActivities, NO_FILTERS);

test("focuses the route name, totals its activities and goes back", async () => {
  const [match] = matches;
  const onBack = jest.fn();
  render(<RoutePanel match={match} onBack={onBack} />);
  expect(screen.getByRole("heading", { name: match.route.name })).toHaveFocus();
  const total = match.activities.reduce((sum, a) => sum + a.distance, 0);
  expect(screen.getByText(formatDistance(total))).toBeInTheDocument();
  expect(screen.getAllByRole("article")).toHaveLength(match.activities.length);
  await userEvent.click(screen.getByRole("button", { name: "All routes" }));
  expect(onBack).toHaveBeenCalled();
});
