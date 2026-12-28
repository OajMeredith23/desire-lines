"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { count } from "@/domain/labels";
import type { ActivitySummary, Units } from "@/domain/types";
import { ActivityList } from "../ActivityList";

export interface PlacePanelProps {
  /** Activities on the route that was clicked. Empty when filters hide it. */
  clicked: readonly ActivitySummary[];
  /** Activities on the other routes through the place, in the order to show them. */
  others: readonly ActivitySummary[];
  routeCount: number;
  onBack: () => void;
  onHover?: (activityId: string | null) => void;
  /** Opens the route that an activity followed. */
  onOpen: (activityId: string) => void;
  /** Takes focus instead of the heading, when coming back from its route. */
  autoFocusId?: string | null;
  units?: Units;
}

/**
 * Activities that passed through a clicked spot: first those on the route that was
 * clicked, then those on any other.
 * Takes focus when it appears: give it a new `key` for each place.
 */
export function PlacePanel({
  clicked,
  others,
  routeCount,
  onBack,
  onHover,
  onOpen,
  autoFocusId,
  units,
}: PlacePanelProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  const focusHeading = useEffectEvent(() => {
    if (!autoFocusId) heading.current?.focus();
  });
  useEffect(() => focusHeading(), []);

  const list = (activities: readonly ActivitySummary[], label?: string) => (
    <ActivityList
      activities={activities}
      label={label}
      onHover={onHover}
      onOpen={onOpen}
      autoFocusId={autoFocusId}
      units={units}
    />
  );
  const group = (title: string, activities: readonly ActivitySummary[]) =>
    activities.length > 0 && (
      <div className="flex flex-col gap-3">
        <h3 className="font-medium">{title}</h3>
        {list(activities, title)}
      </div>
    );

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
          {count(clicked.length + others.length, "activity", "activities")} through here
        </h2>
        <p className="text-sm text-text-muted">On {count(routeCount, "route")}</p>
      </div>
      {clicked.length > 0 ? (
        <>
          {group("This route", clicked)}
          {group("Also through here", others)}
        </>
      ) : (
        list(others)
      )}
    </section>
  );
}
