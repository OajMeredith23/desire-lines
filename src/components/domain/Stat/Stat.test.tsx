import { render, screen } from "@testing-library/react";
import { Stat } from "./Stat";

test("pairs the label with its value", () => {
  render(
    <dl>
      <Stat label="Distance" value="42.2 km" />
    </dl>,
  );
  expect(screen.getByRole("term")).toHaveTextContent("Distance");
  expect(screen.getByRole("definition")).toHaveTextContent("42.2 km");
});
