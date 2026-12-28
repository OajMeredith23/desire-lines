"use client";

import { useId } from "react";
import { Slider as Radix } from "radix-ui";
import { cn } from "@/lib/cn";
import type { NumberRange } from "@/lib/range";

export interface SliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: NumberRange;
  onValueChange: (value: NumberRange) => void;
  /** Turns a value into the text shown and announced, such as "12 km". */
  formatValue?: (value: number) => string;
  className?: string;
}

/** Chooses a range with two handles. */
export function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  onValueChange,
  formatValue = String,
  className,
}: SliderProps) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex justify-between gap-4 text-sm">
        <span id={id} className="font-medium">
          {label}
        </span>
        <span className="text-text-muted tabular-nums">
          {formatValue(value[0])} – {formatValue(value[1])}
        </span>
      </div>
      <Radix.Root
        aria-labelledby={id}
        min={min}
        max={max}
        step={step}
        value={[...value]}
        onValueChange={([from, to]) => onValueChange([from, to])}
        className="relative flex h-6 touch-none items-center select-none"
      >
        <Radix.Track className="relative h-1 grow rounded-full bg-border-strong">
          <Radix.Range className="absolute h-full rounded-full bg-accent" />
        </Radix.Track>
        {(["Minimum", "Maximum"] as const).map((name, index) => (
          <Radix.Thumb
            key={name}
            aria-label={`${name} ${label.toLowerCase()}`}
            aria-valuetext={formatValue(value[index])}
            className="block size-5 rounded-full border-2 border-accent bg-surface"
          />
        ))}
      </Radix.Root>
    </div>
  );
}
