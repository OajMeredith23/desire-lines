import { render, screen } from "@testing-library/react";
import { fixtureActivities } from "@/fixtures/routes";
import { ActivityList } from "./ActivityList";

test("lists every activity in the order given", () => {
  render(<ActivityList activities={fixtureActivities.slice(0, 3)} />);
  expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual(
    fixtureActivities.slice(0, 3).map((a) => a.name),
  );
});
