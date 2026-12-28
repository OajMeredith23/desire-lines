import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "./Toast";

function Trigger() {
  const showToast = useToast();
  return (
    <button onClick={() => showToast({ title: "Saved", tone: "success" })}>Save</button>
  );
}

test("shows each message until it is dismissed", async () => {
  render(
    <ToastProvider>
      <Trigger />
    </ToastProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(screen.getAllByRole("button", { name: "Dismiss" })).toHaveLength(2);
  await userEvent.click(screen.getAllByRole("button", { name: "Dismiss" })[0]);
  expect(screen.getAllByRole("button", { name: "Dismiss" })).toHaveLength(1);
});

test("explains a missing provider", () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  expect(() => render(<Trigger />)).toThrow("inside <ToastProvider>");
});
