"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { RouteMatch } from "@/domain/filterRoutes";
import { formatDistance, formatDuration } from "@/domain/format";
import type { Units } from "@/domain/types";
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
  units?: Units;
}

/** Details of the selected route. Takes focus when the route changes. */
export function RoutePanel({
  match,
  onBack,
  backLabel = "All routes",
  onSaveDetails,
  units,
}: RoutePanelProps) {
  const { route, activities } = match;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [route.id]);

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
        <RouteDetailsEditor key={route.id} route={route} onSave={onSaveDetails} />
      )}
      <dl className="grid grid-cols-3 gap-2">
        <Stat label="Times" value={String(activities.length)} />
        <Stat label="Total distance" value={formatDistance(totalDistance, units)} />
        <Stat label="Total time" value={formatDuration(totalDuration)} />
      </dl>
      {route.profile && <ElevationGraph profile={route.profile} units={units} />}
      <ActivityList activities={activities} units={units} />
    </section>
  );
}
