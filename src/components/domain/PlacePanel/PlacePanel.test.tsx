import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fixtureActivities } from "@/fixtures/routes";
import { PlacePanel } from "./PlacePanel";

test("focuses the total, lists every activity and goes back", async () => {
  const onBack = jest.fn();
  render(
    <PlacePanel
      activities={fixtureActivities.slice(0, 8)}
      routeCount={2}
      onBack={onBack}
    />,
  );
  expect(
    screen.getByRole("heading", { name: "8 activities through here" }),
  ).toHaveFocus();
  expect(screen.getByText("On 2 routes")).toBeInTheDocument();
  expect(screen.getAllByRole("article")).toHaveLength(8);
  await userEvent.click(screen.getByRole("button", { name: "All routes" }));
  expect(onBack).toHaveBeenCalled();
});
