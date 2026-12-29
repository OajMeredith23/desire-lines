import type { ActivitySummary, Units } from "@/domain/types";
import { ActivityCard } from "../ActivityCard";

export interface ActivityListProps {
  activities: readonly ActivitySummary[];
  /** Names the list for screen readers. */
  label?: string;
  /** Called on pointer or keyboard focus, so the map can highlight the route. */
  onHover?: (activityId: string | null) => void;
  /** Makes each card open something. */
  onOpen?: (activityId: string) => void;
  autoFocusId?: string | null;
  units?: Units;
}

export function ActivityList({
  activities,
  label = "Activities",
  onHover,
  onOpen,
  autoFocusId,
  units,
}: ActivityListProps) {
  return (
    <ul aria-label={label} className="flex flex-col gap-3">
      {activities.map((activity) => (
        <li
          key={activity.id}
          onPointerEnter={() => onHover?.(activity.id)}
          onPointerLeave={() => onHover?.(null)}
          onFocus={() => onHover?.(activity.id)}
          onBlur={() => onHover?.(null)}
        >
          <ActivityCard
            activity={activity}
            onOpen={onOpen && (() => onOpen(activity.id))}
            autoFocus={activity.id === autoFocusId}
            units={units}
          />
        </li>
      ))}
    </ul>
  );
}
