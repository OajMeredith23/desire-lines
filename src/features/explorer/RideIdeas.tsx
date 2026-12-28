"use client";

import { useEffect, useEffectEvent, useMemo, useRef } from "react";
import { ArrowLeft, Route as RouteIcon } from "lucide-react";
import { IdeaCard } from "@/components/domain/IdeaCard";
import { RideGoalPicker } from "@/components/domain/RideGoalPicker";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { EmptyState } from "@/components/ui/EmptyState";
import { count } from "@/domain/labels";
import { formatGoal } from "@/domain/rideGoal";
import { suggestRoutes } from "@/domain/suggestRoutes";
import type { Activity, Route } from "@/domain/types";
import type { RideChoice } from "./rideChoice";

export interface RideIdeasProps {
  routes: readonly Route[];
  activities: readonly Activity[];
  choice: RideChoice;
  onChoiceChange: (choice: RideChoice) => void;
  /** Which three to show, counted from 0. */
  page: number;
  onPageChange: (page: number) => void;
  onOpen: (routeId: string) => void;
  onClose: () => void;
  /** Takes focus instead of the heading, when coming back from its route. */
  autoFocusId?: string | null;
}

/** Suggests routes to ride again, three at a time. */
export function RideIdeas({
  routes,
  activities,
  choice,
  page,
  onChoiceChange,
  onPageChange,
  onOpen,
  onClose,
  autoFocusId,
}: RideIdeasProps) {
  const { goal, furtherAway } = choice;
  const { pages, matching } = useMemo(
    () => suggestRoutes(routes, activities, goal, furtherAway),
    [routes, activities, goal, furtherAway],
  );
  // There can be fewer than before, if a route was opened and then hidden.
  const shown = Math.min(page, Math.max(0, pages.length - 1));
  const ideas = pages[shown] ?? [];
  const isLast = shown >= pages.length - 1;

  const heading = useRef<HTMLHeadingElement>(null);
  const results = useRef<HTMLHeadingElement>(null);
  const focusHeading = useEffectEvent(() => {
    if (!ideas.some(({ route }) => route.id === autoFocusId)) heading.current?.focus();
  });
  useEffect(() => focusHeading(), []);

  function turnTo(next: number) {
    onPageChange(next);
    // The new cards are above the button, out of sight on a phone.
    results.current?.focus();
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col gap-4">
        <Button variant="ghost" size="sm" onClick={onClose} className="-ml-3 self-start">
          <ArrowLeft aria-hidden className="size-4" />
          Map
        </Button>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
          Where shall I ride?
        </h2>
        <RideGoalPicker
          value={goal}
          onValueChange={(next) => onChoiceChange({ ...choice, goal: next })}
        />
        <Checkbox
          label="Include routes that start further away"
          checked={furtherAway}
          onCheckedChange={(next) => onChoiceChange({ ...choice, furtherAway: next })}
        />
      </div>

      <section aria-labelledby="ideas-heading" className="flex flex-col gap-4">
        <div>
          <h3
            id="ideas-heading"
            ref={results}
            tabIndex={-1}
            className="scroll-mt-4 text-lg font-semibold outline-none"
          >
            Ideas for {formatGoal(goal)}
          </h3>
          <p role="status" className="text-sm text-text-muted">
            {matching > 0
              ? `${count(matching, "route matches", "routes match")}.`
              : ideas.length > 0 && "No routes match, so here are the nearest."}
            {pages.length > 1 && ` Page ${shown + 1} of ${pages.length}.`}
          </p>
        </div>
        {ideas.length > 0 ? (
          <>
            <ul className="grid gap-4 md:grid-cols-3">
              {ideas.map((idea) => (
                <li key={idea.route.id} className="*:h-full">
                  <IdeaCard
                    idea={idea}
                    goal={goal}
                    onOpen={() => onOpen(idea.route.id)}
                    autoFocus={idea.route.id === autoFocusId}
                  />
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
              {isLast && (
                <p className="text-sm text-text-muted">
                  There are no more routes for {formatGoal(goal)}.
                </p>
              )}
              {pages.length > 1 && (
                <Button onClick={() => turnTo(isLast ? 0 : shown + 1)}>
                  {isLast ? "Back to the first three" : "Show me others"}
                </Button>
              )}
            </div>
          </>
        ) : (
          <EmptyState
            icon={<RouteIcon />}
            title="No routes to suggest"
            description="Every route is marked “Don't suggest this route”. Open one on the map to change that."
          />
        )}
      </section>
    </div>
  );
}
