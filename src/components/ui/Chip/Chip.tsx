import type { ComponentProps } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export interface ChipProps extends Omit<ComponentProps<"button">, "onChange"> {
  selected: boolean;
  onSelectedChange: (selected: boolean) => void;
}

/** A toggle for choosing any number of options from a small set. */
export function Chip({
  selected,
  onSelectedChange,
  className,
  children,
  ...props
}: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelectedChange(!selected)}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-50",
        selected
          ? "border-accent bg-accent-subtle font-medium text-accent"
          : "border-border-strong hover:bg-surface-hover",
        className,
      )}
      {...props}
    >
      {selected && <Check aria-hidden className="size-3.5" />}
      {children}
    </button>
  );
}
