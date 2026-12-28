import { Suspense } from "react";
import { connection } from "next/server";
import { forgetDevices, signIn } from "@/access/actions";
import { isAllowed } from "@/access/session";
import { readPasscode } from "@/access/settings";
import { PasscodeScreen } from "@/features/access/PasscodeScreen";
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
  if (!(await isAllowed())) return <PasscodeScreen onSignIn={signIn} />;
  return (
    <RouteExplorer
      {...await loadExplorerData()}
      onSync={syncGarmin}
      onSaveDetails={saveRouteDetails}
      onForgetDevices={readPasscode() ? forgetDevices : undefined}
    />
  );
}
