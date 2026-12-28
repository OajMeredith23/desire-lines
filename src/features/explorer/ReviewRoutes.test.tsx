import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { RouteDetails } from "@/domain/types";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { ReviewRoutes } from "./ReviewRoutes";
import { useReview } from "./useReview";
import { useRouteDetails, type SaveDetails } from "./useRouteDetails";

// Most ridden first: the canal six times, the Pentlands three times, the coast twice.
const routes = fixtureRoutes.filter(({ id }) =>
  ["canal-commute", "coast-century", "pentland-ride"].includes(id),
);

function setUp(onSave: SaveDetails = async () => undefined) {
  const saved = jest.fn(onSave);
  function Example() {
    const { routes: shown, save } = useRouteDetails(routes, saved);
    const review = useReview(shown, fixtureActivities, save);
    return <ReviewRoutes review={review} onOpen={jest.fn()} onClose={jest.fn()} />;
  }
  render(<Example />);
  const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
  return { saved, press };
}

const showing = () => screen.queryByRole("article")?.querySelector("h3")?.textContent;
const lastSave = (saved: jest.Mock) =>
  saved.mock.lastCall as [string, Partial<RouteDetails>];

test("shows each route once, most ridden first, and saves each choice", async () => {
  const { saved, press } = setUp();
  expect(screen.getByRole("heading", { name: "Review your routes" })).toHaveFocus();
  expect(showing()).toBe("Canal to work");
  expect(screen.getByRole("status")).toHaveTextContent("3 left. Now Canal to work");

  await press("Skip");
  expect(lastSave(saved)).toEqual(["canal-commute", { reviewed: true }]);
  expect(showing()).toBe("Pentlands loop");
  expect(screen.getByRole("button", { name: "Skip" })).toHaveFocus();

  await press("Favourite");
  expect(lastSave(saved)).toEqual([
    "pentland-ride",
    { favourite: true, hidden: false, reviewed: true },
  ]);
  await press("Don't suggest");
  expect(lastSave(saved)).toEqual([
    "coast-century",
    { hidden: true, favourite: false, reviewed: true },
  ]);

  expect(showing()).toBeUndefined();
  expect(screen.getByText("All done")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Review your routes" })).toHaveFocus();
});

test("marking the surface keeps the route, and Skip becomes Next", async () => {
  const { saved, press } = setUp();
  await press("Gravel");
  expect(lastSave(saved)).toEqual(["canal-commute", { surface: "gravel" }]);
  expect(showing()).toBe("Canal to work");
  await press("Next");
  expect(showing()).toBe("Pentlands loop");
});

test("choices can be undone, the latest first, even after the last route", async () => {
  const { saved, press } = setUp();
  const undo = screen.getByRole("button", { name: "Undo" });
  expect(undo).toHaveAttribute("aria-disabled", "true");
  await press("Skip");
  await press("Favourite");
  await press("Skip");
  expect(showing()).toBeUndefined();

  await press("Undo");
  expect(showing()).toBe("East Lothian coast");
  await press("Undo");
  expect(lastSave(saved)).toEqual([
    "pentland-ride",
    { favourite: false, hidden: false, reviewed: false },
  ]);
  expect(showing()).toBe("Pentlands loop");
  await press("Undo");
  expect(showing()).toBe("Canal to work");
  expect(undo).toHaveAttribute("aria-disabled", "true");
  expect(undo).toHaveFocus();
});

test("a choice that cannot be saved brings the route back", async () => {
  const { press } = setUp(async () => "This could not be saved.");
  await press("Favourite");
  expect(await screen.findByRole("alert")).toHaveTextContent("This could not be saved.");
  expect(showing()).toBe("Canal to work");
  expect(screen.getByRole("button", { name: "Undo" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});
