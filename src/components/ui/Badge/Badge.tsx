import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const tones = {
  neutral: "bg-surface-hover text-text",
  accent: "bg-accent-subtle text-accent",
};

export interface BadgeProps extends ComponentProps<"span"> {
  tone?: keyof typeof tones;
}

/** A short, read-only label. For something the user can press, use Chip. */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
