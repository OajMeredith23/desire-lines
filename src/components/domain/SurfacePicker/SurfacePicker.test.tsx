import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Surface } from "@/domain/types";
import { SurfacePicker } from "./SurfacePicker";

function Example({ withAny }: { withAny?: boolean }) {
  const [value, setValue] = useState<Surface | null>(null);
  return <SurfacePicker value={value} onValueChange={setValue} withAny={withAny} />;
}
const pressed = () =>
  screen.queryAllByRole("button", { pressed: true }).map((chip) => chip.textContent);

test("marks one surface, and pressing it again clears it", async () => {
  render(<Example />);
  expect(pressed()).toEqual([]);
  await userEvent.click(screen.getByRole("button", { name: "Road" }));
  await userEvent.click(screen.getByRole("button", { name: "Gravel" }));
  expect(pressed()).toEqual(["Gravel"]);
  await userEvent.click(screen.getByRole("button", { name: "Gravel" }));
  expect(pressed()).toEqual([]);
});

test("offers any surface when filtering", async () => {
  render(<Example withAny />);
  expect(pressed()).toEqual(["Any"]);
  await userEvent.click(screen.getByRole("button", { name: "Gravel" }));
  expect(pressed()).toEqual(["Gravel"]);
  await userEvent.click(screen.getByRole("button", { name: "Any" }));
  expect(pressed()).toEqual(["Any"]);
});
