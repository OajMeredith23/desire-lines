"use client";

import { useState } from "react";
import { DayPicker } from "react-day-picker";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDayRange, fromDay, toDay, type DayRange } from "@/lib/day";
import { Button } from "../Button";
import { Popover } from "../Popover";

export interface DatePreset {
  label: string;
  range: (today: Date) => DayRange;
}

export interface DatePickerProps {
  label: string;
  value: DayRange;
  onValueChange: (value: DayRange) => void;
  /** Shortcuts shown above the calendar. */
  presets?: readonly DatePreset[];
}

const navButton =
  "hover:bg-surface-hover inline-flex size-8 items-center justify-center rounded-md disabled:opacity-40";

/** Chooses a first and last day. */
export function DatePicker({
  label,
  value,
  onValueChange,
  presets = [],
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const from = value.from ? fromDay(value.from) : undefined;
  const to = value.to ? fromDay(value.to) : undefined;
  const text = formatDayRange(value);

  return (
    <Popover
      label={label}
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button size="sm" aria-label={`${label}: ${text}`}>
          <Calendar aria-hidden className="size-4 text-text-muted" />
          {text}
        </Button>
      }
    >
      {presets.length > 0 && (
        <div className="mb-3 flex max-w-64 flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.label}
              size="sm"
              onClick={() => {
                onValueChange(preset.range(new Date()));
                setOpen(false);
              }}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      )}
      <DayPicker
        mode="range"
        autoFocus
        weekStartsOn={1}
        defaultMonth={to ?? from}
        selected={from || to ? { from, to } : undefined}
        onSelect={(range) =>
          onValueChange({
            from: range?.from && toDay(range.from),
            to: range?.to && toDay(range.to),
          })
        }
        components={{
          Chevron: ({ orientation }) =>
            orientation === "left" ? (
              <ChevronLeft aria-hidden className="size-4" />
            ) : (
              <ChevronRight aria-hidden className="size-4" />
            ),
        }}
        classNames={{
          months: "relative",
          nav: "absolute right-0 top-0 flex gap-1",
          button_previous: navButton,
          button_next: navButton,
          month_caption: "flex h-8 items-center text-sm font-medium",
          month_grid: "mt-2 border-collapse",
          weekday: "text-text-muted size-9 text-xs font-normal",
          day: "size-9 p-0 text-center text-sm tabular-nums",
          day_button: "hover:bg-surface-hover size-9 rounded-md",
          outside: "text-text-muted",
          today: "font-bold",
          range_middle: "bg-accent-subtle",
          range_start:
            "bg-accent-subtle rounded-l-md [&>button]:bg-accent [&>button]:text-on-accent",
          range_end:
            "bg-accent-subtle rounded-r-md [&>button]:bg-accent [&>button]:text-on-accent",
        }}
      />
      <div className="mt-3 flex justify-between">
        <Button size="sm" variant="ghost" onClick={() => onValueChange({})}>
          Clear
        </Button>
        <Button size="sm" onClick={() => setOpen(false)}>
          Done
        </Button>
      </div>
    </Popover>
  );
}
