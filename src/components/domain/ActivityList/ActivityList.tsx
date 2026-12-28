import type { ActivitySummary, Units } from "@/domain/types";
import { ActivityCard } from "../ActivityCard";

export interface ActivityListProps {
  activities: readonly ActivitySummary[];
  /** Called on pointer or keyboard focus, so the map can highlight the route. */
  onHover?: (activityId: string | null) => void;
  units?: Units;
}

export function ActivityList({ activities, onHover, units }: ActivityListProps) {
  return (
    <ul aria-label="Activities" className="flex flex-col gap-3">
      {activities.map((activity) => (
        <li
          key={activity.id}
          onPointerEnter={() => onHover?.(activity.id)}
          onPointerLeave={() => onHover?.(null)}
          onFocus={() => onHover?.(activity.id)}
          onBlur={() => onHover?.(null)}
        >
          <ActivityCard activity={activity} units={units} />
        </li>
      ))}
    </ul>
  );
}
