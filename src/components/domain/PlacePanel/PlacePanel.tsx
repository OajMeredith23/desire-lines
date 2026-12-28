"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { count } from "@/domain/labels";
import type { ActivitySummary, Units } from "@/domain/types";
import { ActivityList } from "../ActivityList";

export interface PlacePanelProps {
  /** Every activity that passed through the place, in the order to show them. */
  activities: readonly ActivitySummary[];
  routeCount: number;
  onBack: () => void;
  onHover?: (activityId: string | null) => void;
  units?: Units;
}

/**
 * Activities that passed through a clicked spot, whichever route they followed.
 * Takes focus when it appears: give it a new `key` for each place.
 */
export function PlacePanel({
  activities,
  routeCount,
  onBack,
  onHover,
  units,
}: PlacePanelProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <section aria-labelledby="place-heading" className="flex flex-col gap-4">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-3 self-start">
        <ArrowLeft aria-hidden className="size-4" />
        All routes
      </Button>
      <div>
        <h2
          id="place-heading"
          ref={heading}
          tabIndex={-1}
          className="text-xl font-semibold outline-none"
        >
          {count(activities.length, "activity", "activities")} through here
        </h2>
        <p className="text-sm text-text-muted">On {count(routeCount, "route")}</p>
      </div>
      <ActivityList activities={activities} onHover={onHover} units={units} />
    </section>
  );
}
