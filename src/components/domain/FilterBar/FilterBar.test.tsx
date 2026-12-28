import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NO_FILTERS } from "@/domain/filterRoutes";
import { FilterBar } from "./FilterBar";

test("changes one filter and keeps the others", async () => {
  const onValueChange = jest.fn();
  const value = { ...NO_FILTERS, days: { from: "2026-01-01" } };
  render(<FilterBar value={value} longest={10_000} onValueChange={onValueChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Race" }));
  expect(onValueChange).toHaveBeenCalledWith({ ...value, tags: ["race"] });
});

test("offers to clear only when something is active", async () => {
  const onValueChange = jest.fn();
  const props = { longest: 10_000, onValueChange };
  const { rerender } = render(<FilterBar value={NO_FILTERS} {...props} />);
  expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  rerender(<FilterBar value={{ ...NO_FILTERS, tags: ["race"] }} {...props} />);
  await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(onValueChange).toHaveBeenCalledWith(NO_FILTERS);
});

test("hides the tag filter when there are no tags to offer", () => {
  render(
    <FilterBar value={NO_FILTERS} longest={10_000} tags={[]} onValueChange={jest.fn()} />,
  );
  expect(screen.queryByRole("group", { name: "Tags" })).not.toBeInTheDocument();
});
