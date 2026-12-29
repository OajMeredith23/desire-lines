"use client";

import { useMemo, useState } from "react";
import { Compass, Download, ListChecks, MapPin } from "lucide-react";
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
import { ForgetDevices } from "@/features/access/ForgetDevices";
import { filterRoutes, NO_FILTERS, type RouteMatch } from "@/domain/filterRoutes";
import { count } from "@/domain/labels";
import { DEFAULT_CHOICE, readChoice, saveChoice } from "./rideChoice";
import { ReviewRoutes } from "./ReviewRoutes";
import { RideIdeas } from "./RideIdeas";
import { matchesThrough } from "@/domain/passesThrough";
import {
  TAGS,
  type Activity,
  type Place,
  type Position,
  type Route,
} from "@/domain/types";
import { useReview } from "./useReview";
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
  /** Leave out when the app does not ask for a passcode. */
  onForgetDevices?: () => Promise<void>;
}

/** Also stands for the button that opens it, where a route's id is expected. */
type Screen = "ideas" | "review";
const SCREEN_NAMES: Record<Screen, string> = {
  ideas: "Ride ideas",
  review: "Review your routes",
};

export function RouteExplorer({
  routes: loadedRoutes,
  activities,
  sample,
  lastSync,
  onSync,
  canSaveDetails,
  detailsDamaged,
  onSaveDetails,
  onForgetDevices,
}: RouteExplorerProps) {
  const { routes, save } = useRouteDetails(loadedRoutes, onSaveDetails);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // A clicked spot that several routes share. `selectedId` is then the one on top.
  const [place, setPlace] = useState<Place | null>(null);
  // The activity whose route was opened from the list of a clicked spot.
  const [opened, setOpened] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // Where the elevation graph is being read out.
  const [spot, setSpot] = useState<Position | null>(null);
  const [returnFocusTo, setReturnFocusTo] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);
  // Covers the map. The ideas and the review can each open a route on the map, which
  // going back returns from.
  const [screen, setScreen] = useState<Screen | null>(null);
  const [openedFrom, setOpenedFrom] = useState<{ screen: Screen; id: string } | null>(
    null,
  );
  const [choice, setChoice] = useState(DEFAULT_CHOICE);
  const [ideasPage, setIdeasPage] = useState(0);
  // Kept here, so that it stays open while looking at a route.
  const [forecastOpen, setForecastOpen] = useState(false);
  const review = useReview(routes, activities, save);
  const canReview = canSaveDetails && review.left.length > 0;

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
      details &&
      (details.favourite ||
        details.hidden ||
        details.name ||
        details.note ||
        details.surface ||
        details.reviewed),
  );
  const activityCount = matches.reduce((sum, match) => sum + match.activities.length, 0);

  const here = useMemo(
    () => (place ? matchesThrough(place, matches, activities) : []),
    [place, matches, activities],
  );
  // The clicked route stays in front of the others. Undefined when filters hide it.
  const clickedHere = here.find((match) => match.route.id === selectedId);
  const othersHere = useMemo(
    () => here.filter((match) => match.route.id !== selectedId),
    [here, selectedId],
  );
  const countHere = here.reduce((sum, match) => sum + match.activities.length, 0);
  const throughHere = here.find((match) =>
    match.activities.some((activity) => activity.id === opened),
  );
  const openRoute = place
    ? matches.find((match) => match.route.id === throughHere?.route.id)
    : selected;
  const openRouteId = openRoute?.route.id;
  const frontId = openRouteId ?? clickedHere?.route.id;
  const [highlighted, behind] = useMemo(() => {
    const others = openRouteId ? [] : othersHere.map((match) => match.route.id);
    return frontId ? [[frontId], others] : [others, []];
  }, [frontId, openRouteId, othersHere]);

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

  function openIdeas() {
    setChoice(readChoice());
    setIdeasPage(0);
    setOpenedFrom(null);
    setScreen("ideas");
  }

  function openReview() {
    setOpenedFrom(null);
    setScreen("review");
  }

  function closeScreen() {
    // The button for the review goes once nothing is left.
    setReturnFocusTo(screen === "review" && !canReview ? "ideas" : screen);
    setScreen(null);
    setOpenedFrom(null);
  }

  function openFromScreen(id: string) {
    // Screens ignore the map's filters, which could hide the route.
    if (!matches.some((match) => match.route.id === id)) setFilters(NO_FILTERS);
    select(id);
    if (screen) setOpenedFrom({ screen, id });
    setScreen(null);
  }

  function goBack() {
    if (openedFrom) {
      select(null);
      setOpenedFrom(openedFrom);
      setScreen(openedFrom.screen);
      return;
    }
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
    setOpenedFrom(null);
    if (id) setPanelOpen(true);
  }

  return (
    <AppShell
      actions={<ThemeToggle />}
      panelOpen={panelOpen}
      onPanelOpenChange={setPanelOpen}
      screen={
        screen === "review" ? (
          <ReviewRoutes
            review={review}
            onOpen={openFromScreen}
            onClose={closeScreen}
            autoFocusId={openedFrom?.id}
          />
        ) : (
          screen === "ideas" && (
            <RideIdeas
              routes={routes}
              activities={activities}
              choice={choice}
              onChoiceChange={(next) => {
                setChoice(next);
                saveChoice(next);
                setIdeasPage(0);
              }}
              forecast={
                sample ? undefined : { open: forecastOpen, onOpenChange: setForecastOpen }
              }
              page={ideasPage}
              onPageChange={setIdeasPage}
              onOpen={openFromScreen}
              onClose={closeScreen}
              autoFocusId={openedFrom?.id}
            />
          )
        )
      }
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
              {/* Shown again when a screen closes, so that they can take focus back. */}
              {!openRoute && here.length === 0 && !screen && (
                <div className="flex flex-col gap-2">
                  <Button
                    variant="primary"
                    autoFocus={returnFocusTo === "ideas"}
                    onClick={openIdeas}
                  >
                    <Compass aria-hidden className="size-4" />
                    Where shall I ride?
                  </Button>
                  {canReview && (
                    <Button autoFocus={returnFocusTo === "review"} onClick={openReview}>
                      <ListChecks aria-hidden className="size-4" />
                      Review your routes ({review.left.length} left)
                    </Button>
                  )}
                </div>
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
                  onSpot={setSpot}
                  gpxUrl={
                    sample
                      ? undefined
                      : `/routes/${encodeURIComponent(openRoute.route.id)}/gpx`
                  }
                  backLabel={
                    openedFrom
                      ? SCREEN_NAMES[openedFrom.screen]
                      : place
                        ? `${count(countHere, "activity", "activities")} through here`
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
                  clicked={newestFirst(clickedHere ? [clickedHere] : [])}
                  others={newestFirst(othersHere)}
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
                  {onForgetDevices && <ForgetDevices onForget={onForgetDevices} />}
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
        behindIds={behind}
        place={here.length > 0 ? place : null}
        spot={spot}
        hoveredId={hoveredId}
        onSelect={selectOnMap}
        onHover={setHoveredId}
      />
    </AppShell>
  );
}

function newestFirst(matches: readonly RouteMatch[]) {
  return matches
    .flatMap((match) => match.activities)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}
