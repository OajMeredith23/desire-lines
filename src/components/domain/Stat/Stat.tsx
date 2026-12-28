export interface StatProps {
  label: string;
  /** Already formatted, unit included. */
  value: string;
}

/** One labelled figure. Place inside a <dl>. */
export function Stat({ label, value }: StatProps) {
  return (
    <div className="flex flex-col">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  );
}
