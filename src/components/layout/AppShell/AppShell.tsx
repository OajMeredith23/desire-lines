"use client";

import { useId, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export interface AppShellProps {
  /** Shown at the end of the header. */
  actions?: ReactNode;
  panel: ReactNode;
  /** The map, which fills the remaining space. */
  children: ReactNode;
  /** Covers the panel and map, which keep their state behind it. */
  screen?: ReactNode;
  /** Phones only: whether the bottom panel is expanded. */
  panelOpen: boolean;
  onPanelOpenChange: (open: boolean) => void;
}

/** Side panel and map on wide screens; map above a bottom panel on phones. */
export function AppShell({
  actions,
  panel,
  children,
  screen,
  panelOpen,
  onPanelOpenChange,
}: AppShellProps) {
  const panelId = useId();
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <h1 className="font-semibold tracking-tight">Desire Lines</h1>
        {actions}
      </header>
      <main className="relative min-h-0 grow">
        {screen && <div className="absolute inset-0 overflow-y-auto">{screen}</div>}
        {/* Invisible, not removed, so that the map keeps its size and position. */}
        <div
          className={cn(
            "flex h-full flex-col-reverse md:flex-row",
            screen && "invisible",
          )}
        >
          <div
            className={cn(
              "z-panel flex shrink-0 flex-col border-border bg-surface max-md:border-t md:w-96 md:border-r",
              panelOpen && "max-md:h-3/5",
            )}
          >
            <Button
              variant="ghost"
              className="w-full rounded-none md:hidden"
              aria-expanded={panelOpen}
              aria-controls={panelId}
              onClick={() => onPanelOpenChange(!panelOpen)}
            >
              {panelOpen ? (
                <ChevronDown aria-hidden className="size-4" />
              ) : (
                <ChevronUp aria-hidden className="size-4" />
              )}
              {panelOpen ? "Hide panel" : "Show panel"}
            </Button>
            <div
              id={panelId}
              className={cn(
                "min-h-0 grow overflow-y-auto p-4",
                !panelOpen && "max-md:hidden",
              )}
            >
              {panel}
            </div>
          </div>
          <div className="relative min-h-0 min-w-0 grow">{children}</div>
        </div>
      </main>
    </div>
  );
}
