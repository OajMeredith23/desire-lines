import { SPORT_LABELS } from "@/domain/labels";
import type { Sport } from "@/domain/types";
import { SPORT_DASHES } from "../routeLayers";

const LINE_WIDTH = 3;

export interface MapLegendProps {
  /** Only the sports currently on the map. */
  sports: readonly Sport[];
}

/** Explains line colours and patterns when routes are coloured by sport. */
export function MapLegend({ sports }: MapLegendProps) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-raised px-3 py-2 text-xs shadow-raised">
      <ul aria-label="Legend" className="flex flex-wrap gap-x-4 gap-y-1">
        {sports.map((sport) => (
          <li key={sport} className="flex items-center gap-2">
            <svg aria-hidden width="28" height="4">
              <line
                x2="28"
                y1="2"
                y2="2"
                stroke={`var(--sport-${sport})`}
                strokeWidth={LINE_WIDTH}
                strokeDasharray={SPORT_DASHES[sport]
                  ?.map((n) => n * LINE_WIDTH)
                  .join(" ")}
              />
            </svg>
            {SPORT_LABELS[sport]}
          </li>
        ))}
      </ul>
      <p className="text-text-muted">Brighter where you go more often</p>
    </div>
  );
}
