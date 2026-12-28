import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "./ThemeToggle";

afterEach(() => {
  delete document.documentElement.dataset.theme;
  localStorage.clear();
});

test("switches the theme and remembers it", async () => {
  render(<ThemeToggle />);
  await userEvent.click(screen.getByRole("button", { name: "Use dark theme" }));
  expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  expect(localStorage.getItem("theme")).toBe("dark");
  expect(
    await screen.findByRole("button", { name: "Use light theme" }),
  ).toBeInTheDocument();
});
