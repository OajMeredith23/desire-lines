import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fixtureActivities } from "@/fixtures/routes";
import { ActivityList } from "./ActivityList";

test("lists every activity in the order given", () => {
  render(<ActivityList activities={fixtureActivities.slice(0, 3)} />);
  expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual(
    fixtureActivities.slice(0, 3).map((a) => a.name),
  );
});

test("reports the activity under the pointer or holding keyboard focus", async () => {
  const onHover = jest.fn();
  const [first, second] = fixtureActivities;
  render(<ActivityList activities={[first, second]} onHover={onHover} />);
  await userEvent.hover(screen.getAllByRole("article")[0]);
  expect(onHover).toHaveBeenLastCalledWith(first.id);
  await userEvent.unhover(screen.getAllByRole("article")[0]);
  expect(onHover).toHaveBeenLastCalledWith(null);
  await userEvent.tab();
  expect(onHover).toHaveBeenLastCalledWith(first.id);
  await userEvent.tab();
  expect(onHover).toHaveBeenLastCalledWith(second.id);
});
