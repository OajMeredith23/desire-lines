"use client";

import type { ReactNode } from "react";
import { Dialog as Radix } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "../IconButton";

export interface DialogProps {
  /** A single button that opens the dialog. Leave out when controlling `open`. */
  trigger?: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
  /** Action buttons, placed at the end. */
  footer?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where the panel sits. Sheet sets this; use the default for dialogs. */
  placement?: "center" | "right" | "bottom";
}

const placements = {
  center:
    "top-1/2 left-1/2 max-h-[85dvh] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border",
  right: "animate-enter inset-y-0 right-0 w-[calc(100vw-3rem)] max-w-sm border-l",
  bottom: "animate-enter inset-x-0 bottom-0 max-h-[85dvh] rounded-t-lg border-t",
};

/** Blocks the page until the user finishes or dismisses it. */
export function Dialog({
  trigger,
  title,
  description,
  children,
  footer,
  defaultOpen,
  open,
  onOpenChange,
  placement = "center",
}: DialogProps) {
  return (
    <Radix.Root defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
      {trigger && <Radix.Trigger asChild>{trigger}</Radix.Trigger>}
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-overlay bg-overlay" />
        <Radix.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed z-overlay flex flex-col gap-4 overflow-y-auto border-border bg-surface-raised p-5 shadow-overlay",
            placements[placement],
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <Radix.Title className="text-lg font-semibold">{title}</Radix.Title>
              {description && (
                <Radix.Description className="text-sm text-text-muted">
                  {description}
                </Radix.Description>
              )}
            </div>
            <Radix.Close asChild>
              <IconButton label="Close" icon={<X aria-hidden />} size="sm" />
            </Radix.Close>
          </div>
          {children}
          {footer && <div className="flex justify-end gap-2">{footer}</div>}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
