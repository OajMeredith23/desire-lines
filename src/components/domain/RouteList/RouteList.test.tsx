import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { filterRoutes, NO_FILTERS } from "@/domain/filterRoutes";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { RouteList } from "./RouteList";

const matches = filterRoutes(fixtureRoutes, fixtureActivities, NO_FILTERS);

test("selects a route and highlights it on keyboard focus", async () => {
  const onSelect = jest.fn();
  const onHover = jest.fn();
  render(<RouteList matches={matches} onSelect={onSelect} onHover={onHover} />);
  await userEvent.tab();
  expect(onHover).toHaveBeenLastCalledWith(matches[0].route.id);
  await userEvent.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledWith(matches[0].route.id);
});

test("explains an empty list", () => {
  render(<RouteList matches={[]} onSelect={jest.fn()} />);
  expect(screen.getByText("No routes match")).toBeInTheDocument();
});
