"use client";

import { useId } from "react";
import { Minus, Plus } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { formatGoal, goalOf, GOALS } from "@/domain/rideGoal";
import type { RideGoal } from "@/domain/suggestRoutes";
import type { Units } from "@/domain/types";

const MEASURES = [
  { measure: "time", label: "Riding time", less: "Less time", more: "More time" },
  { measure: "distance", label: "Distance", less: "Shorter", more: "Longer" },
] as const;

export interface RideGoalPickerProps {
  value: RideGoal;
  onValueChange: (value: RideGoal) => void;
  units?: Units;
}

/** Chooses a riding time or a distance: one press for the usual ones, or in small steps. */
export function RideGoalPicker({ value, onValueChange, units }: RideGoalPickerProps) {
  const id = useId();
  const { measure, amount } = value;
  const { quick, step, min, max } = GOALS[measure];
  const words = MEASURES.find((option) => option.measure === measure)!;
  const change = (next: number) => onValueChange(goalOf(measure, next));

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <div role="group" aria-label="Choose by" className="flex gap-2">
        {MEASURES.map((option) => (
          <Chip
            key={option.measure}
            selected={option.measure === measure}
            onSelectedChange={() => {
              if (option.measure === measure) return;
              // The same place in the other list, as a starting point.
              const position = quick.findIndex((choice) => choice >= amount);
              const { measure: next } = option;
              onValueChange(goalOf(next, GOALS[next].quick[position]));
            }}
          >
            {option.label}
          </Chip>
        ))}
      </div>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2">
        <span id={id} className="sr-only">
          {words.label}
        </span>
        {quick.map((choice) => (
          <Chip
            key={choice}
            selected={choice === amount}
            onSelectedChange={() => change(choice)}
          >
            {formatGoal({ measure, amount: choice, orMore: false }, units)}
            {choice === max && (
              <>
                <span aria-hidden className="-ml-1.5">
                  +
                </span>
                <span className="sr-only"> or more</span>
              </>
            )}
          </Chip>
        ))}
      </div>
      <div className="flex items-center gap-1">
        <IconButton
          label={words.less}
          icon={<Minus aria-hidden />}
          variant="outline"
          size="sm"
          disabled={amount <= min}
          onClick={() => change(amount - step)}
        />
        <output className="min-w-28 text-center text-sm font-medium tabular-nums">
          {formatGoal(value, units)}
        </output>
        <IconButton
          label={words.more}
          icon={<Plus aria-hidden />}
          variant="outline"
          size="sm"
          disabled={amount >= max}
          onClick={() => change(amount + step)}
        />
      </div>
    </div>
  );
}
