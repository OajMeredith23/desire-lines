"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Popover } from "@/components/ui/Popover";
import { Slider } from "@/components/ui/Slider";
import { formatDistance } from "@/domain/format";
import type { RouteFilters, Units } from "@/domain/types";

const STEP = 1000;

export interface DistanceFilterProps {
  /** `null` means any distance. */
  value: RouteFilters["distance"];
  onValueChange: (value: RouteFilters["distance"]) => void;
  /** Length of the longest activity, in metres. */
  longest: number;
  units?: Units;
}

export function DistanceFilter({
  value,
  onValueChange,
  longest,
  units,
}: DistanceFilterProps) {
  const max = Math.max(STEP, Math.ceil(longest / STEP) * STEP);
  const format = (metres: number) => formatDistance(metres, units);
  const text = value ? `${format(value[0])} – ${format(value[1])}` : "Any distance";
  return (
    <Popover
      label="Distance"
      trigger={
        <Button size="sm" aria-label={`Distance: ${text}`}>
          {text}
          <ChevronDown aria-hidden className="size-4 text-text-muted" />
        </Button>
      }
    >
      <Slider
        label="Distance"
        className="w-64"
        min={0}
        max={max}
        step={STEP}
        value={value ?? [0, max]}
        formatValue={format}
        onValueChange={([from, to]) =>
          onValueChange(from === 0 && to === max ? null : [from, to])
        }
      />
    </Popover>
  );
}
