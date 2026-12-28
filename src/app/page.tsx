import { RouteExplorer } from "@/features/explorer/RouteExplorer";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";

export default function Home() {
  return <RouteExplorer routes={fixtureRoutes} activities={fixtureActivities} />;
}
