import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DatePicker } from "./DatePicker";

const range = { from: "2026-05-04", to: "2026-05-17" };

test("names the button with the current range", () => {
  render(<DatePicker label="Dates" value={range} onValueChange={jest.fn()} />);
  expect(
    screen.getByRole("button", { name: "Dates: 4 May 2026 – 17 May 2026" }),
  ).toBeInTheDocument();
});

test("reports a chosen day as a plain calendar day", async () => {
  const onValueChange = jest.fn();
  render(<DatePicker label="Dates" value={range} onValueChange={onValueChange} />);
  await userEvent.click(screen.getByRole("button", { name: /Dates/ }));
  await userEvent.click(screen.getByRole("button", { name: /May 20th, 2026/ }));
  expect(onValueChange).toHaveBeenCalledWith({ from: "2026-05-04", to: "2026-05-20" });
});

test("clears the range", async () => {
  const onValueChange = jest.fn();
  render(<DatePicker label="Dates" value={range} onValueChange={onValueChange} />);
  await userEvent.click(screen.getByRole("button", { name: /Dates/ }));
  await userEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(onValueChange).toHaveBeenCalledWith({});
});

test("applies a preset and closes", async () => {
  const onValueChange = jest.fn();
  const may = { from: "2026-05-01", to: "2026-05-31" };
  render(
    <DatePicker
      label="Dates"
      value={{}}
      onValueChange={onValueChange}
      presets={[{ label: "May", range: () => may }]}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /Dates/ }));
  await userEvent.click(screen.getByRole("button", { name: "May" }));
  expect(onValueChange).toHaveBeenCalledWith(may);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("starts weeks on Monday, matching the UK date format", async () => {
  render(<DatePicker label="Dates" value={range} onValueChange={jest.fn()} />);
  await userEvent.click(screen.getByRole("button", { name: /Dates/ }));
  expect(document.querySelector("th")).toHaveTextContent("Mo");
});
