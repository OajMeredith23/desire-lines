"use client";

import type { ReactNode } from "react";
import { Tooltip as Radix } from "radix-ui";

export interface TooltipProps {
  content: string;
  /** A single focusable element. */
  children: ReactNode;
  defaultOpen?: boolean;
  side?: "top" | "right" | "bottom" | "left";
}

/** Extra detail on hover or focus. Never the only place for essential information. */
export function Tooltip({ content, children, defaultOpen, side = "top" }: TooltipProps) {
  return (
    <Radix.Provider delayDuration={300}>
      <Radix.Root defaultOpen={defaultOpen}>
        <Radix.Trigger asChild>{children}</Radix.Trigger>
        <Radix.Portal>
          <Radix.Content
            side={side}
            sideOffset={6}
            className="z-popover rounded-sm bg-text px-2 py-1 text-xs text-surface"
          >
            {content}
          </Radix.Content>
        </Radix.Portal>
      </Radix.Root>
    </Radix.Provider>
  );
}
