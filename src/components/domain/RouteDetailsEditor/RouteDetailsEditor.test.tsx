import { render, screen, waitFor } from "@testing-library/react";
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

test("saves a trimmed name and note, then closes", async () => {
  const onSave = saved();
  render(<RouteDetailsEditor route={route} onSave={onSave} />);
  await userEvent.click(screen.getByRole("button", { name: "Name and note" }));
  const name = screen.getByRole("textbox", { name: "Name" });
  expect(name).toHaveValue("");
  expect(name).toHaveAttribute("placeholder", fixtureRoutes[0].name);
  await userEvent.type(name, "  Canal loop {Enter}");
  expect(onSave).toHaveBeenLastCalledWith({
    name: "Canal loop",
    note: "Muddy after rain",
  });
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

test("keeps what was typed when it cannot be saved", async () => {
  const onSave = jest.fn(async () => "This could not be saved.");
  render(<RouteDetailsEditor route={route} onSave={onSave} />);
  await userEvent.click(screen.getByRole("button", { name: "Name and note" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "Canal loop");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("This could not be saved.");
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Canal loop");
});
