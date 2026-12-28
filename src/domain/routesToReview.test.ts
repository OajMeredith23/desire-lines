import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { NO_DETAILS, withDetails } from "./routeDetails";
import { routesToReview } from "./routesToReview";

const names = (routes = fixtureRoutes) =>
  routesToReview(routes, fixtureActivities).map(({ route }) => route.name);

test("starts with the most ridden, then the most recent", () => {
  expect(names().slice(0, 5)).toEqual([
    "Canal to work",
    "Arthur's Seat circuit",
    "Pentlands loop",
    "Hermitage and Blackford Hill",
    "East Lothian coast",
  ]);
  expect(names()).toHaveLength(fixtureRoutes.length);
});

test("leaves out only reviewed routes, whatever else was said about them", () => {
  const [canal, coast, ...rest] = fixtureRoutes;
  const left = names([
    withDetails(canal, { ...NO_DETAILS, reviewed: true }),
    withDetails(coast, { ...NO_DETAILS, favourite: true }),
    ...rest,
  ]);
  expect(left).not.toContain("Canal to work");
  expect(left).toContain("East Lothian coast");
});
