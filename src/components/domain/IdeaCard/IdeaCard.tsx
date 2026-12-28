import { Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDistance, formatDuration, formatElevation } from "@/domain/format";
import { SURFACE_LABELS } from "@/domain/labels";
import type { RideGoal, Suggestion } from "@/domain/suggestRoutes";
import type { Units } from "@/domain/types";
import { formatDay } from "@/lib/day";
import { ElevationGraph } from "../ElevationGraph";
import { RouteThumbnail } from "../RouteThumbnail";
import { Stat } from "../Stat";

export interface IdeaCardProps {
  idea: Suggestion;
  /** What was asked for, to say how a route that misses it differs. Leave out if nothing. */
  goal?: RideGoal;
  onOpen: () => void;
  /** Puts keyboard focus on the card when it appears. */
  autoFocus?: boolean;
  units?: Units;
}

/** One route to consider riding, or to review. Pressing anywhere on it opens the route. */
export function IdeaCard({ idea, goal, onOpen, autoFocus, units }: IdeaCardProps) {
  const { route } = idea;
  return (
    <article className="relative flex flex-col gap-3 rounded-lg border border-border p-4 hover:bg-surface-hover">
      <div className="flex items-start gap-3">
        <RouteThumbnail geometry={route.geometry} className="size-24 shrink-0" />
        <div className="flex min-w-0 grow flex-col items-start gap-1">
          <h3 className="max-w-full font-medium break-words">
            {/* Stretched over the card, so all of it can be pressed. */}
            <button
              type="button"
              autoFocus={autoFocus}
              onClick={onOpen}
              className="text-left after:absolute after:inset-0 after:rounded-lg"
            >
              {route.name}
            </button>
          </h3>
          {route.details?.favourite && (
            <p className="flex items-center gap-1 text-sm text-accent">
              <Star aria-hidden className="size-4 fill-current" />
              Favourite
            </p>
          )}
          {route.details?.surface && (
            <Badge>{SURFACE_LABELS[route.details.surface]}</Badge>
          )}
          {goal && idea.misses && <Badge>{describeMiss(idea, goal, units)}</Badge>}
        </div>
      </div>
      {route.profile && (
        <ElevationGraph profile={route.profile} size="small" units={units} />
      )}
      <dl className="grid grid-cols-3 gap-x-2 gap-y-3 text-sm">
        <Stat label="Distance" value={formatDistance(idea.distance, units)} />
        <Stat label="Riding time" value={formatDuration(idea.duration)} />
        <Stat label="Climbing" value={formatElevation(idea.elevationGain, units)} />
        <Stat label="Last ridden" value={formatDay(idea.lastRidden.slice(0, 10))} />
        <Stat label="Times" value={String(idea.times)} />
      </dl>
      {route.details?.note && (
        <p className="line-clamp-3 text-sm break-words whitespace-pre-line text-text-muted">
          {route.details.note}
        </p>
      )}
    </article>
  );
}

/** For example "A bit longer: 2h 40m". */
function describeMiss(idea: Suggestion, goal: RideGoal, units?: Units): string {
  const byTime = goal.measure === "time";
  const size = byTime ? idea.duration : idea.distance;
  const much = Math.abs(size - goal.amount) > goal.amount / 2;
  const direction = idea.misses === "under" ? "shorter" : "longer";
  const actual = byTime ? formatDuration(size) : formatDistance(size, units);
  return `${much ? "Much" : "A bit"} ${direction}: ${actual}`;
}
