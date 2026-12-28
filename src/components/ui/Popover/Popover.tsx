"use client";

import type { ReactNode } from "react";
import { Popover as Radix } from "radix-ui";
import { cn } from "@/lib/cn";

export interface PopoverProps {
  /** A single button that opens the popover. */
  trigger: ReactNode;
  /** Names the popover for screen readers. */
  label: string;
  children: ReactNode;
  align?: "start" | "center" | "end";
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** Small, non-blocking controls next to their trigger. For tasks, use Dialog. */
export function Popover({
  trigger,
  label,
  children,
  align = "start",
  defaultOpen,
  open,
  onOpenChange,
  className,
}: PopoverProps) {
  return (
    <Radix.Root defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
      <Radix.Trigger asChild>{trigger}</Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          aria-label={label}
          align={align}
          sideOffset={6}
          collisionPadding={12}
          className={cn(
            "z-popover max-h-(--radix-popover-content-available-height) max-w-[calc(100vw-1.5rem)] animate-enter overflow-y-auto rounded-lg border border-border bg-surface-raised p-4 shadow-overlay",
            className,
          )}
        >
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
