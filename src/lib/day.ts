/** A calendar day as `YYYY-MM-DD`, with no time zone attached. */
export type Day = string;

/** A range of days, inclusive at both ends. A missing end is unbounded. */
export interface DayRange {
  from?: Day;
  to?: Day;
}

/** The calendar day a Date falls on in the browser's own time zone. */
export function toDay(date: Date): Day {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Midnight at the start of the day, in the browser's own time zone. */
export function fromDay(day: Day): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

// A fixed locale, so the server and the browser always render the same text.
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDay(day: Day): string {
  return dayFormat.format(new Date(`${day}T00:00:00Z`));
}

export function formatDayRange({ from, to }: DayRange): string {
  if (from && to)
    return from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`;
  if (from) return `From ${formatDay(from)}`;
  if (to) return `Until ${formatDay(to)}`;
  return "Any time";
}
