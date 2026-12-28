"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

/** The page's outline, shown while activities are read. */
export function ExplorerLoading() {
  return (
    <AppShell
      actions={<ThemeToggle />}
      panelOpen
      onPanelOpenChange={() => {}}
      panel={
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-14" />
          ))}
        </div>
      }
    >
      <div className="grid h-full place-items-center bg-surface-sunken">
        <Spinner label="Loading your routes" className="size-8" />
      </div>
    </AppShell>
  );
}
