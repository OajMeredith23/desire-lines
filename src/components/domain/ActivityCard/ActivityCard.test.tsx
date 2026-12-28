import { render, screen } from "@testing-library/react";
import type { Activity } from "@/domain/types";
import { ActivityCard } from "./ActivityCard";

const activity: Activity = {
  id: "7",
  source: "strava",
  sourceUrl: "https://www.strava.com/activities/7",
  name: "Morning commute",
  sport: "ride",
  startedAt: "2026-06-08T23:30:00",
  distance: 8200,
  duration: 1500,
  elevationGain: 38,
  tags: ["commute"],
  geometry: [],
};

test("shows the details, tags and source link", () => {
  render(<ActivityCard activity={activity} />);
  expect(screen.getByRole("heading", { name: "Morning commute" })).toBeInTheDocument();
  for (const text of ["8 Jun 2026", "8.2 km", "25m", "38 m", "Commute"]) {
    expect(screen.getByText(text)).toBeInTheDocument();
  }
  expect(screen.getByRole("link")).toHaveAttribute("href", activity.sourceUrl);
});

test("can use imperial units", () => {
  render(<ActivityCard activity={activity} units="imperial" />);
  expect(screen.getByText("5.1 mi")).toBeInTheDocument();
});
