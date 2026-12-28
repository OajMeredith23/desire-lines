"use client";

import { Chip } from "@/components/ui/Chip";
import { SURFACE_LABELS } from "@/domain/labels";
import { SURFACES, type Surface } from "@/domain/types";

export interface SurfacePickerProps {
  /** `null` when neither is chosen. */
  value: Surface | null;
  onValueChange: (value: Surface | null) => void;
  /** Adds a choice for `null`. Use it when filtering, not when marking a route. */
  withAny?: boolean;
}

/** Chooses one surface or neither. Pressing the chosen one again clears it. */
export function SurfacePicker({ value, onValueChange, withAny }: SurfacePickerProps) {
  return (
    <div role="group" aria-label="Surface" className="flex flex-wrap gap-2">
      {withAny && (
        <Chip selected={value === null} onSelectedChange={() => onValueChange(null)}>
          Any
        </Chip>
      )}
      {SURFACES.map((surface) => (
        <Chip
          key={surface}
          selected={surface === value}
          onSelectedChange={(selected) => onValueChange(selected ? surface : null)}
        >
          {SURFACE_LABELS[surface]}
        </Chip>
      ))}
    </div>
  );
}
