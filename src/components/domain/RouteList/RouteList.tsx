"use client";

import { Route as RouteIcon, Star } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import type { RouteMatch } from "@/domain/filterRoutes";
import { formatDistance } from "@/domain/format";
import { count } from "@/domain/labels";
import type { Units } from "@/domain/types";
import { cn } from "@/lib/cn";

export interface RouteListProps {
  matches: readonly RouteMatch[];
  onSelect: (routeId: string) => void;
  /** Called on pointer or keyboard focus, so the map can highlight the route. */
  onHover?: (routeId: string | null) => void;
  hoveredId?: string | null;
  /** Puts keyboard focus on this route when the list appears. */
  autoFocusId?: string | null;
  units?: Units;
}

/** The keyboard and screen reader equivalent of clicking a line on the map. */
export function RouteList({
  matches,
  onSelect,
  onHover,
  hoveredId,
  autoFocusId,
  units,
}: RouteListProps) {
  if (matches.length === 0) {
    return (
      <EmptyState
        icon={<RouteIcon />}
        title="No routes match"
        description="Try a longer time period or a wider distance."
      />
    );
  }
  return (
    <ul aria-label="Routes" className="flex flex-col">
      {matches.map(({ route, activities }) => (
        <li key={route.id}>
          <button
            type="button"
            autoFocus={route.id === autoFocusId}
            onClick={() => onSelect(route.id)}
            onPointerEnter={() => onHover?.(route.id)}
            onPointerLeave={() => onHover?.(null)}
            onFocus={() => onHover?.(route.id)}
            onBlur={() => onHover?.(null)}
            className={cn(
              "flex w-full items-center gap-3 rounded-md p-3 text-left hover:bg-surface-hover",
              route.id === hoveredId && "bg-surface-hover",
            )}
          >
            <span className="min-w-0 grow">
              <span className="block truncate text-sm font-medium">{route.name}</span>
              <span className="block text-sm text-text-muted">
                {count(activities.length, "activity", "activities")}
              </span>
            </span>
            {route.details?.favourite && (
              <span className="text-accent">
                <Star aria-hidden className="size-4 fill-current" />
                <span className="sr-only">Favourite</span>
              </span>
            )}
            <span className="text-sm tabular-nums">
              {formatDistance(activities[0].distance, units)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
