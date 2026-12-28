import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NO_DETAILS, withDetails } from "@/domain/routeDetails";
import { fixtureRoutes } from "@/fixtures/routes";
import { RouteDetailsEditor } from "./RouteDetailsEditor";

const route = withDetails(fixtureRoutes[0], {
  ...NO_DETAILS,
  favourite: true,
  note: "Muddy after rain",
});
const saved = () => jest.fn(async () => undefined as string | undefined);

test("shows the details, and each toggle can be undone", async () => {
  const onSave = saved();
  render(<RouteDetailsEditor route={route} onSave={onSave} />);
  expect(screen.getByText("Muddy after rain")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Favourite", pressed: true }));
  expect(onSave).toHaveBeenLastCalledWith({ favourite: false });
  await userEvent.click(screen.getByRole("checkbox", { name: /Don't suggest/ }));
  expect(onSave).toHaveBeenLastCalledWith({ hidden: true });
  expect(screen.getByRole("button", { name: "Road" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await userEvent.click(screen.getByRole("button", { name: "Gravel" }));
  expect(onSave).toHaveBeenLastCalledWith({ surface: "gravel" });
});
