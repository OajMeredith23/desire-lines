import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SyncStatus } from "./SyncStatus";

test("shows progress, ignores a second press, then says what is new", async () => {
  let finish: (outcome: { added: number }) => void = () => {};
  const onSync = jest.fn(
    () => new Promise<{ added: number }>((resolve) => (finish = resolve)),
  );
  render(<SyncStatus lastSync="2026-06-08T09:41" onSync={onSync} />);
  expect(screen.getByText("Synced 8 Jun 2026, 09:41")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Sync" }));
  const button = screen.getByRole("button", { name: /Syncing/ });
  expect(button).toHaveAttribute("aria-busy", "true");
  await userEvent.click(button);
  expect(onSync).toHaveBeenCalledTimes(1);
  await act(async () => finish({ added: 1 }));
  expect(await screen.findByText("1 new activity.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sync" })).toHaveFocus();
});

test.each([
  [{ added: 0 }, "No new activities."],
  [{ added: 0, problem: "Key expired." }, "Key expired."],
  [{ added: 3, problem: "Stopped early." }, "3 new activities. Stopped early."],
])("describes %j", async (outcome, text) => {
  render(<SyncStatus lastSync={null} onSync={async () => outcome} />);
  expect(screen.getByText("Not synced with Garmin yet")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Sync" }));
  expect(await screen.findByText(text)).toBeInTheDocument();
});

test("says so when the app itself has stopped", async () => {
  const onSync = () => Promise.reject(new Error("offline"));
  render(<SyncStatus lastSync={null} onSync={onSync} />);
  await userEvent.click(screen.getByRole("button", { name: "Sync" }));
  expect(await screen.findByText(/did not respond/)).toBeInTheDocument();
});
