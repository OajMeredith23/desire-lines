import { Suspense } from "react";
import { connection } from "next/server";
import { ExplorerLoading } from "@/features/explorer/ExplorerLoading";
import { loadExplorerData } from "@/features/explorer/loadExplorerData";
import { saveRouteDetails } from "@/features/explorer/saveRouteDetails";
import { syncGarmin } from "@/features/explorer/syncGarmin";
import { RouteExplorer } from "@/features/explorer/RouteExplorer";

export default function Home() {
  return (
    <Suspense fallback={<ExplorerLoading />}>
      <Explorer />
    </Suspense>
  );
}

async function Explorer() {
  // Read on each visit, so private activities are never written into the build.
  await connection();
  return (
    <RouteExplorer
      {...await loadExplorerData()}
      onSync={syncGarmin}
      onSaveDetails={saveRouteDetails}
    />
  );
}
