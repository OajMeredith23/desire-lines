import { cn } from "@/lib/cn";

/** Holds the shape of loading content. Size it with `className`. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      data-testid="skeleton"
      className={cn("animate-pulse rounded-md bg-surface-hover", className)}
    />
  );
}
