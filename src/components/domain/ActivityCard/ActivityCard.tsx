import { Badge } from "@/components/ui/Badge";
import { formatDistance, formatDuration, formatElevation } from "@/domain/format";
import { TAG_LABELS } from "@/domain/labels";
import type { ActivitySummary, Units } from "@/domain/types";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/day";
import { SourceLink } from "../SourceLink";
import { Stat } from "../Stat";

export interface ActivityCardProps {
  activity: ActivitySummary;
  /** Makes the whole card open something. Its source link still works on its own. */
  onOpen?: () => void;
  /** Puts keyboard focus on the card when it appears. */
  autoFocus?: boolean;
  units?: Units;
}

export function ActivityCard({ activity, onOpen, autoFocus, units }: ActivityCardProps) {
  return (
    <article
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-border p-4",
        onOpen && "relative hover:bg-surface-hover",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 grow">
          <h3 className="font-medium break-words">
            {onOpen ? (
              // Stretched over the card, so all of it can be clicked.
              <button
                type="button"
                autoFocus={autoFocus}
                onClick={onOpen}
                className="text-left after:absolute after:inset-0 after:rounded-lg"
              >
                {activity.name}
              </button>
            ) : (
              activity.name
            )}
          </h3>
          <p className="text-sm text-text-muted">
            <time dateTime={activity.startedAt}>
              {formatDay(activity.startedAt.slice(0, 10))}
            </time>
          </p>
        </div>
        {activity.tags.length > 0 && (
          <div className="flex flex-wrap justify-end gap-1">
            {activity.tags.map((tag) => (
              <Badge key={tag}>{TAG_LABELS[tag]}</Badge>
            ))}
          </div>
        )}
      </div>
      <dl className="grid grid-cols-3 gap-2 text-sm">
        <Stat label="Distance" value={formatDistance(activity.distance, units)} />
        <Stat label="Moving time" value={formatDuration(activity.duration)} />
        <Stat label="Climbing" value={formatElevation(activity.elevationGain, units)} />
      </dl>
      {/* Above the stretched button. */}
      <div className="relative self-start">
        <SourceLink
          source={activity.source}
          href={activity.sourceUrl}
          activityName={activity.name}
        />
      </div>
    </article>
  );
}
