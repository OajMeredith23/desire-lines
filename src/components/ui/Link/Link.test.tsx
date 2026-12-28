import { render, screen } from "@testing-library/react";
import { Link } from "./Link";

test("external links open safely in a new tab and say so", () => {
  render(
    <Link href="https://example.com" external>
      Docs
    </Link>,
  );
  const link = screen.getByRole("link", { name: "Docs (opens in a new tab)" });
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
});

test("internal links stay in the same tab", () => {
  render(<Link href="/about">About</Link>);
  expect(screen.getByRole("link", { name: "About" })).not.toHaveAttribute("target");
});
