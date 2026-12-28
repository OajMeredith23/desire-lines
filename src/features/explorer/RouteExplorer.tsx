"use client";

import { useMemo, useState } from "react";
import { FilterBar } from "@/components/domain/FilterBar";
import { RouteList } from "@/components/domain/RouteList";
import { RoutePanel } from "@/components/domain/RoutePanel";
import { AppShell } from "@/components/layout/AppShell";
import { RouteMap } from "@/components/map/RouteMap";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { filterRoutes, NO_FILTERS } from "@/domain/filterRoutes";
import { count } from "@/domain/labels";
import type { Activity, Route } from "@/domain/types";

export interface RouteExplorerProps {
  routes: readonly Route[];
  activities: readonly Activity[];
}

export function RouteExplorer({ routes, activities }: RouteExplorerProps) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [returnFocusTo, setReturnFocusTo] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);

  const matches = useMemo(
    () => filterRoutes(routes, activities, filters),
    [routes, activities, filters],
  );
  const visibleRoutes = useMemo(() => matches.map((match) => match.route), [matches]);
  const longest = useMemo(
    () => activities.reduce((max, activity) => Math.max(max, activity.distance), 0),
    [activities],
  );
  // Undefined when filters hide the selected route, which shows the list again.
  const selected = matches.find((match) => match.route.id === selectedId);
  const activityCount = matches.reduce((sum, match) => sum + match.activities.length, 0);

  function select(id: string | null) {
    setSelectedId(id);
    setHoveredId(null);
    setReturnFocusTo(null);
    if (id) setPanelOpen(true);
  }

  return (
    <AppShell
      actions={<ThemeToggle />}
      panelOpen={panelOpen}
      onPanelOpenChange={setPanelOpen}
      panel={
        <div className="flex flex-col gap-4">
          <FilterBar value={filters} onValueChange={setFilters} longest={longest} />
          <p role="status" className="text-sm text-text-muted">
            {count(matches.length, "route")},{" "}
            {count(activityCount, "activity", "activities")}
          </p>
          {selected ? (
            <RoutePanel
              match={selected}
              onBack={() => {
                select(null);
                setReturnFocusTo(selected.route.id);
              }}
            />
          ) : (
            <RouteList
              matches={matches}
              onSelect={select}
              onHover={setHoveredId}
              hoveredId={hoveredId}
              autoFocusId={returnFocusTo}
            />
          )}
        </div>
      }
    >
      <RouteMap
        routes={visibleRoutes}
        selectedId={selected?.route.id ?? null}
        hoveredId={hoveredId}
        onSelect={select}
        onHover={setHoveredId}
        colorBy="sport"
      />
    </AppShell>
  );
}
