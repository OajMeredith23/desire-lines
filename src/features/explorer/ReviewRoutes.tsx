"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { ArrowLeft, Check, EyeOff, Star, Undo2 } from "lucide-react";
import { IdeaCard } from "@/components/domain/IdeaCard";
import { NameAndNote } from "@/components/domain/NameAndNote";
import { SurfacePicker } from "@/components/domain/SurfacePicker";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { NO_DETAILS } from "@/domain/routeDetails";
import type { Review } from "./useReview";

export interface ReviewRoutesProps {
  review: Review;
  /** Shows a route on the map. */
  onOpen: (routeId: string) => void;
  onClose: () => void;
  /** Takes focus instead of the heading, when coming back from its route. */
  autoFocusId?: string | null;
}

/** Shows one route at a time, to say which are worth suggesting. */
export function ReviewRoutes({
  review: { left, problem, change, decide, undo },
  onOpen,
  onClose,
  autoFocusId,
}: ReviewRoutesProps) {
  const current = left.at(0);
  const done = !current;
  const details = current?.route.details ?? NO_DETAILS;
  const { favourite, hidden, surface, name, note } = details;
  const touched = favourite || hidden || surface || name || note;

  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useEffectEvent(() => {
    // The button that was pressed stays, unless that was the last route.
    const inUse = document.activeElement !== document.body;
    if (!inUse && !(current && current.route.id === autoFocusId))
      heading.current?.focus();
  });
  useEffect(() => focusHeading(), [done]);

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col gap-4 px-4 pt-4 md:pt-6">
      <Button variant="ghost" size="sm" onClick={onClose} className="-ml-3 self-start">
        <ArrowLeft aria-hidden className="size-4" />
        Map
      </Button>
      <div>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
          Review your routes
        </h2>
        <p role="status" className="text-sm text-text-muted">
          {current ? (
            <>
              {left.length} left
              <span className="sr-only">. Now {current.route.name}</span>
            </>
          ) : (
            "None left"
          )}
        </p>
      </div>

      {current ? (
        <>
          <IdeaCard
            key={current.route.id}
            idea={current}
            onOpen={() => onOpen(current.route.id)}
            autoFocus={current.route.id === autoFocusId}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SurfacePicker
              value={surface}
              onValueChange={(next) => change({ surface: next })}
            />
            <NameAndNote key={current.route.id} route={current.route} onSave={change} />
          </div>
        </>
      ) : (
        <EmptyState
          icon={<Check />}
          title="All done"
          description="New routes appear here after a sync. You can change any route from its own page."
        />
      )}
      {problem && (
        <p role="alert" className="text-sm text-danger">
          {problem}
        </p>
      )}

      {/* Within reach of a thumb on a phone, whatever the length of the note. */}
      <div className="sticky bottom-0 mt-auto grid grid-cols-2 gap-2 bg-surface py-4 md:static md:mt-0">
        <Button
          variant="ghost"
          // Not `disabled`, which would lose keyboard focus after the last undo.
          aria-disabled={!undo}
          onClick={undo}
          className="h-12 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        >
          <Undo2 aria-hidden className="size-4" />
          Undo
        </Button>
        {current && (
          <>
            <Button className="h-12" onClick={() => decide()}>
              {touched ? "Next" : "Skip"}
            </Button>
            <Button
              className="h-12"
              onClick={() => decide({ hidden: true, favourite: false })}
            >
              <EyeOff aria-hidden className="size-4" />
              Don&apos;t suggest
            </Button>
            <Button
              className="h-12"
              onClick={() => decide({ favourite: true, hidden: false })}
            >
              <Star aria-hidden className="size-4" />
              Favourite
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
