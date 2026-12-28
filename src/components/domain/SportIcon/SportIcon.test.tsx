import { render, screen } from "@testing-library/react";
import { SPORT_LABELS } from "@/domain/labels";
import { SPORTS } from "@/domain/types";
import { SportIcon } from "./SportIcon";

test.each(SPORTS)("names the %s icon", (sport) => {
  render(<SportIcon sport={sport} />);
  expect(screen.getByRole("img", { name: SPORT_LABELS[sport] })).toBeInTheDocument();
});
