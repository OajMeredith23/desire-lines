"use client";

import { useMemo, useState } from "react";
import { Download, MapPin } from "lucide-react";
import { FilterBar } from "@/components/domain/FilterBar";
import { PlacePanel } from "@/components/domain/PlacePanel";
import { RouteList } from "@/components/domain/RouteList";
import { RoutePanel } from "@/components/domain/RoutePanel";
import { SyncStatus, type SyncStatusProps } from "@/components/domain/SyncStatus";
import { AppShell } from "@/components/layout/AppShell";
import { RouteMap } from "@/components/map/RouteMap";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { filterRoutes, NO_FILTERS } from "@/domain/filterRoutes";
import { count } from "@/domain/labels";
import { matchesThrough } from "@/domain/passesThrough";
import { TAGS, type Activity, type Place, type Route } from "@/domain/types";
import { useRouteDetails, type SaveDetails } from "./useRouteDetails";

export interface RouteExplorerProps {
  routes: readonly Route[];
  activities: readonly Activity[];
  /** Says that the routes are invented, and how to see real ones. */
  sample?: boolean;
  lastSync: SyncStatusProps["lastSync"];
  onSync: SyncStatusProps["onSync"];
  canSaveDetails: boolean;
  /** Says that favourites, names and notes could not be read. */
  detailsDamaged?: boolean;
  onSaveDetails: SaveDetails;
}

export function RouteExplorer({
  routes: loadedRoutes,
  activities,
  sample,
  lastSync,
  onSync,
  canSaveDetails,
  detailsDamaged,
  onSaveDetails,
}: RouteExplorerProps) {
  const { routes, save } = useRouteDetails(loadedRoutes, onSaveDetails);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // A clicked spot that several routes share. `selectedId` is then the one on top.
  const [place, setPlace] = useState<Place | null>(null);
  // The activity whose route was opened from the list of a clicked spot.
  const [opened, setOpened] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [returnFocusTo, setReturnFocusTo] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);

  const matches = useMemo(
    () => filterRoutes(routes, activities, filters),
    [routes, activities, filters],
  );
  const visibleRoutes = useMemo(() => matches.map((match) => match.route), [matches]);
  const visibleActivities = useMemo(() => {
    const shown = new Set(matches.flatMap((match) => match.activities.map((a) => a.id)));
    return activities.filter((activity) => shown.has(activity.id));
  }, [matches, activities]);
  const longest = useMemo(
    () => activities.reduce((max, activity) => Math.max(max, activity.distance), 0),
    [activities],
  );
  const tags = useMemo(
    () =>
      TAGS.filter((tag) => activities.some((activity) => activity.tags.includes(tag))),
    [activities],
  );
  // Undefined when filters hide the selected route, which shows the list again.
  const selected = matches.find((match) => match.route.id === selectedId);
  const hasDetails = routes.some(
    ({ details }) =>
      details && (details.favourite || details.hidden || details.name || details.note),
  );
  const activityCount = matches.reduce((sum, match) => sum + match.activities.length, 0);

  const here = useMemo(
    () => (place ? matchesThrough(place, matches, activities) : []),
    [place, matches, activities],
  );
  const activitiesHere = useMemo(
    () =>
      here
        .flatMap((match) => match.activities)
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
    [here],
  );
  const throughHere = here.find((match) =>
    match.activities.some((activity) => activity.id === opened),
  );
  const openRoute = place
    ? matches.find((match) => match.route.id === throughHere?.route.id)
    : selected;
  const openRouteId = openRoute?.route.id;
  const highlighted = useMemo(() => {
    if (openRouteId) return [openRouteId];
    return here.map((match) => match.route.id);
  }, [here, openRouteId]);

  function selectOnMap(id: string | null, clicked: Place) {
    select(id);
    if (id && matchesThrough(clicked, matches, activities).length > 1) setPlace(clicked);
  }

  function hoverActivity(id: string | null) {
    const match = here.find(({ activities }) => activities.some((a) => a.id === id));
    setHoveredId(match?.route.id ?? null);
  }

  function openActivity(id: string) {
    setOpened(id);
    setHoveredId(null);
    setReturnFocusTo(null);
  }

  function goBack() {
    if (openRoute && place) {
      setOpened(null);
      setReturnFocusTo(opened);
      return;
    }
    select(null);
    setReturnFocusTo(selectedId);
  }

  function select(id: string | null) {
    setSelectedId(id);
    setPlace(null);
    setOpened(null);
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
          <SyncStatus lastSync={lastSync} onSync={onSync} />
          {activities.length === 0 ? (
            <EmptyState
              icon={<MapPin />}
              title="No bike rides yet"
              description="Record one with GPS and send it to Garmin Connect, then sync again."
            />
          ) : (
            <>
              {sample && (
                <p className="rounded-md bg-surface-sunken p-3 text-sm text-text-muted">
                  These routes are invented. Sync with Garmin to see your own.
                </p>
              )}
              {detailsDamaged && (
                <p className="rounded-md bg-surface-sunken p-3 text-sm text-danger">
                  Your favourites, names and notes could not be read, so they can&apos;t
                  be shown or changed. The README explains how to restore a backup.
                </p>
              )}
              <FilterBar
                value={filters}
                onValueChange={setFilters}
                longest={longest}
                tags={tags}
              />
              <p role="status" className="text-sm text-text-muted">
                {count(matches.length, "route")},{" "}
                {count(activityCount, "activity", "activities")}
              </p>
              {openRoute ? (
                <RoutePanel
                  match={openRoute}
                  onBack={goBack}
                  backLabel={
                    place
                      ? `${count(activitiesHere.length, "activity", "activities")} through here`
                      : undefined
                  }
                  onSaveDetails={
                    canSaveDetails
                      ? (changes) => save(openRoute.route, changes)
                      : undefined
                  }
                />
              ) : here.length > 0 ? (
                <PlacePanel
                  key={place?.centre.join()}
                  activities={activitiesHere}
                  routeCount={here.length}
                  onBack={goBack}
                  onHover={hoverActivity}
                  onOpen={openActivity}
                  autoFocusId={returnFocusTo}
                />
              ) : (
                <>
                  <RouteList
                    matches={matches}
                    onSelect={select}
                    onHover={setHoveredId}
                    hoveredId={hoveredId}
                    autoFocusId={returnFocusTo}
                  />
                  {hasDetails && (
                    <Button asChild variant="ghost" size="sm" className="self-start">
                      <a href="/route-details" download>
                        <Download aria-hidden className="size-4" />
                        Download favourites and notes
                      </a>
                    </Button>
                  )}
                </>
              )}
            </>
          )}
        </div>
      }
    >
      <RouteMap
        // Starts again at the right place when real routes replace the sample.
        key={sample ? "sample" : activities.length > 0 ? "own" : "empty"}
        routes={visibleRoutes}
        activities={visibleActivities}
        selectedIds={highlighted}
        place={here.length > 0 ? place : null}
        hoveredId={hoveredId}
        onSelect={selectOnMap}
        onHover={setHoveredId}
      />
    </AppShell>
  );
}
