"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { RouteMatch } from "@/domain/filterRoutes";
import { formatDistance, formatDuration } from "@/domain/format";
import { pointAlong } from "@/domain/pointAlong";
import type { Position, Units } from "@/domain/types";
import { formatDay } from "@/lib/day";
import { ActivityList } from "../ActivityList";
import { ElevationGraph } from "../ElevationGraph";
import { RouteDetailsEditor, type RouteDetailsEditorProps } from "../RouteDetailsEditor";
import { Stat } from "../Stat";

export interface RoutePanelProps {
  match: RouteMatch;
  onBack: () => void;
  /** Where `onBack` leads. */
  backLabel?: string;
  /** Leave out when details cannot be changed, as for sample routes. */
  onSaveDetails?: RouteDetailsEditorProps["onSave"];
  /** Where to download the route from. Leave out when there is no recording of it. */
  gpxUrl?: string;
  /**
   * Called with the place being read out on the elevation graph, or null when none is.
   * Must not change between renders.
   */
  onSpot?: (spot: Position | null) => void;
  units?: Units;
}

/** Details of the selected route. Takes focus when the route changes. */
export function RoutePanel({
  match,
  onBack,
  backLabel = "All routes",
  onSaveDetails,
  gpxUrl,
  onSpot,
  units,
}: RoutePanelProps) {
  const { route, activities } = match;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [route.id]);

  // Leaving the route ends the readout, which no event reports.
  useEffect(() => () => onSpot?.(null), [onSpot, route.id]);

  function readOut(distance: number | null) {
    const length = route.profile?.at(-1)?.[0];
    // As a share, because the line on the map is simplified and so a little shorter.
    const spot =
      distance === null || !length ? null : pointAlong(route.geometry, distance / length);
    onSpot?.(spot);
  }

  const totalDistance = activities.reduce((sum, a) => sum + a.distance, 0);
  const totalDuration = activities.reduce((sum, a) => sum + a.duration, 0);

  return (
    <section aria-labelledby="route-heading" className="flex flex-col gap-4">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-3 self-start">
        <ArrowLeft aria-hidden className="size-4" />
        {backLabel}
      </Button>
      <div>
        <h2
          id="route-heading"
          ref={heading}
          tabIndex={-1}
          className="text-xl font-semibold break-words outline-none"
        >
          {route.name}
        </h2>
        <p className="text-sm text-text-muted">
          Last on {formatDay(activities[0].startedAt.slice(0, 10))}
        </p>
      </div>
      {onSaveDetails && (
        <RouteDetailsEditor
          key={`details-${route.id}`}
          route={route}
          onSave={onSaveDetails}
        />
      )}
      <dl className="grid grid-cols-3 gap-2">
        <Stat label="Times" value={String(activities.length)} />
        <Stat label="Total distance" value={formatDistance(totalDistance, units)} />
        <Stat label="Total time" value={formatDuration(totalDuration)} />
      </dl>
      {route.profile && (
        <ElevationGraph
          key={`elevation-${route.id}`}
          profile={route.profile}
          onRead={readOut}
          units={units}
        />
      )}
      {gpxUrl && (
        <Button asChild className="self-start">
          <a href={gpxUrl} download>
            <Download aria-hidden className="size-4" />
            Download GPX
          </a>
        </Button>
      )}
      <ActivityList activities={activities} units={units} />
    </section>
  );
}
