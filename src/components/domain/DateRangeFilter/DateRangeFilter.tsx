"use client";

import { DatePicker, type DatePreset } from "@/components/ui/DatePicker";
import { toDay, type DayRange } from "@/lib/day";

const presets: DatePreset[] = [
  {
    label: "Last 30 days",
    range: (today) => {
      const from = new Date(today);
      from.setDate(from.getDate() - 29);
      return { from: toDay(from), to: toDay(today) };
    },
  },
  {
    label: "This year",
    range: (today) => ({ from: `${today.getFullYear()}-01-01`, to: toDay(today) }),
  },
  {
    label: "Last year",
    range: (today) => {
      const year = today.getFullYear() - 1;
      return { from: `${year}-01-01`, to: `${year}-12-31` };
    },
  },
];

export interface DateRangeFilterProps {
  value: DayRange;
  onValueChange: (value: DayRange) => void;
}

export function DateRangeFilter(props: DateRangeFilterProps) {
  return <DatePicker label="Dates" presets={presets} {...props} />;
}
