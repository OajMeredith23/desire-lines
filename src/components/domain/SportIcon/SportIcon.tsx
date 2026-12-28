import { Activity, Bike, Footprints, Mountain, Timer } from "lucide-react";
import { SPORT_LABELS } from "@/domain/labels";
import type { Sport } from "@/domain/types";
import { cn } from "@/lib/cn";

const icons = {
  ride: Bike,
  run: Timer,
  walk: Footprints,
  hike: Mountain,
  other: Activity,
};

const colours = {
  ride: "text-sport-ride",
  run: "text-sport-run",
  walk: "text-sport-walk",
  hike: "text-sport-hike",
  other: "text-sport-other",
};

export interface SportIconProps {
  sport: Sport;
  className?: string;
}

export function SportIcon({ sport, className }: SportIconProps) {
  const Icon = icons[sport];
  return (
    <Icon
      role="img"
      aria-label={SPORT_LABELS[sport]}
      className={cn("size-5 shrink-0", colours[sport], className)}
    />
  );
}
