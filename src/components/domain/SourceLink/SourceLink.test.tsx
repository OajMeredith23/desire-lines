import { render, screen } from "@testing-library/react";
import { SourceLink } from "./SourceLink";

test("uses the wording Strava requires and links to the activity", () => {
  render(
    <SourceLink
      source="strava"
      href="https://www.strava.com/activities/7"
      activityName="Lap"
    />,
  );
  const link = screen.getByRole("link", { name: /^View on Strava \(Lap\)/ });
  expect(link).toHaveAttribute("href", "https://www.strava.com/activities/7");
});
