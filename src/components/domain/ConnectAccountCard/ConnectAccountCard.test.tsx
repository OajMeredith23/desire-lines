import { render, screen } from "@testing-library/react";
import { ConnectAccountCard } from "./ConnectAccountCard";

test.each([
  ["connected", "Connected"],
  ["coming-soon", "Coming soon"],
] as const)("says when a source is %s", (status, text) => {
  render(<ConnectAccountCard name="Strava" description="Import rides" status={status} />);
  expect(screen.getByRole("region", { name: "Strava" })).toHaveTextContent(text);
});
