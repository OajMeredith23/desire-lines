import { cn } from "@/lib/cn";

export interface SpinnerProps {
  /** Announced to screen readers. Leave out when nearby text already says it. */
  label?: string;
  className?: string;
}

export function Spinner({ label, className }: SpinnerProps) {
  return (
    <span role={label ? "status" : undefined} className="inline-flex">
      <span
        aria-hidden
        className={cn(
          "size-4 animate-spin rounded-full border-2 border-current border-r-transparent",
          className,
        )}
      />
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
