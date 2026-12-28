import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs } from "./Tabs";

test("shows the first tab, then switches with the arrow keys", async () => {
  render(
    <Tabs
      label="Details"
      items={[
        { value: "a", label: "First", content: "One" },
        { value: "b", label: "Second", content: "Two" },
      ]}
    />,
  );
  expect(screen.getByRole("tabpanel")).toHaveTextContent("One");
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Two");
});
