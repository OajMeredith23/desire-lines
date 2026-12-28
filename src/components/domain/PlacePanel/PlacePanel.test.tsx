import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fixtureActivities } from "@/fixtures/routes";
import { PlacePanel } from "./PlacePanel";

test("focuses the total, lists every activity and goes back", async () => {
  const onBack = jest.fn();
  render(
    <PlacePanel
      clicked={fixtureActivities.slice(0, 3)}
      others={fixtureActivities.slice(3, 8)}
      routeCount={2}
      onBack={onBack}
      onOpen={jest.fn()}
    />,
  );
  expect(
    screen.getByRole("heading", { name: "8 activities through here" }),
  ).toHaveFocus();
  expect(screen.getByText("On 2 routes")).toBeInTheDocument();
  const cards = (name: string) =>
    within(screen.getByRole("list", { name })).getAllByRole("article");
  expect(cards("This route")).toHaveLength(3);
  expect(cards("Also through here")).toHaveLength(5);
  await userEvent.click(screen.getByRole("button", { name: "All routes" }));
  expect(onBack).toHaveBeenCalled();
});

test("opens an activity, and can start on the one just opened", async () => {
  const onOpen = jest.fn();
  const [first, second] = fixtureActivities;
  render(
    <PlacePanel
      clicked={[]}
      others={[first, second]}
      routeCount={1}
      onBack={jest.fn()}
      onOpen={onOpen}
      autoFocusId={second.id}
    />,
  );
  // Without the clicked route there is nothing to tell apart.
  expect(screen.queryByText("This route")).not.toBeInTheDocument();
  expect(screen.queryByText("Also through here")).not.toBeInTheDocument();
  const cards = screen.getAllByRole("article");
  expect(within(cards[1]).getByRole("button")).toHaveFocus();
  await userEvent.click(within(cards[0]).getByRole("button", { name: first.name }));
  expect(onOpen).toHaveBeenCalledWith(first.id);
  await userEvent.click(within(cards[0]).getByRole("link"));
  expect(onOpen).toHaveBeenCalledTimes(1);
});
