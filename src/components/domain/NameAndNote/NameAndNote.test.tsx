import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NO_DETAILS, withDetails } from "@/domain/routeDetails";
import { fixtureRoutes } from "@/fixtures/routes";
import { NameAndNote } from "./NameAndNote";

const route = withDetails(fixtureRoutes[0], { ...NO_DETAILS, note: "Muddy after rain" });

test("saves a trimmed name and note, then closes", async () => {
  const onSave = jest.fn(async () => undefined);
  render(<NameAndNote route={route} onSave={onSave} />);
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
  render(<NameAndNote route={route} onSave={onSave} />);
  await userEvent.click(screen.getByRole("button", { name: "Name and note" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "Canal loop");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("This could not be saved.");
  expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Canal loop");
});
