"use client";

import { useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { count } from "@/domain/labels";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/day";

export interface SyncStatusProps {
  /** Local wall-clock time, `YYYY-MM-DDTHH:mm`. Null before the first sync. */
  lastSync: string | null;
  /** Resolves with the number of new activities, and what went wrong, if anything. */
  onSync: () => Promise<{ added: number; problem?: string }>;
}

/** When activities were last fetched, with a button to fetch new ones. */
export function SyncStatus({ lastSync, onSync }: SyncStatusProps) {
  const [syncing, startSync] = useTransition();
  const [result, setResult] = useState<{ added: number; problem?: string } | null>(null);

  function sync() {
    setResult(null);
    startSync(async () => {
      // Fails only when the app itself cannot be reached.
      const outcome = await onSync().catch(() => ({
        added: 0,
        problem: "The app did not respond. Check that it is still running.",
      }));
      startSync(() => setResult(outcome));
    });
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0 text-sm">
        <p className="text-text-muted">
          {lastSync
            ? `Synced ${formatDay(lastSync.slice(0, 10))}, ${lastSync.slice(11, 16)}`
            : "Not synced with Garmin yet"}
        </p>
        <div aria-live="polite" className={cn(result?.problem && "text-danger")}>
          {syncing && !lastSync && <p>The first sync can take several minutes.</p>}
          {result && !syncing && <p>{describe(result)}</p>}
        </div>
      </div>
      <Button size="sm" loading={syncing} onClick={sync}>
        {!syncing && <RefreshCw aria-hidden className="size-4" />}
        {syncing ? "Syncing" : "Sync"}
      </Button>
    </div>
  );
}

function describe({ added, problem }: { added: number; problem?: string }): string {
  const news = added > 0 && `${count(added, "new activity", "new activities")}.`;
  if (problem) return news ? `${news} ${problem}` : problem;
  return news || "No new activities.";
}
