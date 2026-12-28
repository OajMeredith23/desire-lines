import type { Activity, Units } from "@/domain/types";
import { ActivityCard } from "../ActivityCard";

export interface ActivityListProps {
  activities: readonly Activity[];
  units?: Units;
}

export function ActivityList({ activities, units }: ActivityListProps) {
  return (
    <ul aria-label="Activities" className="flex flex-col gap-3">
      {activities.map((activity) => (
        <li key={activity.id}>
          <ActivityCard activity={activity} units={units} />
        </li>
      ))}
    </ul>
  );
}
