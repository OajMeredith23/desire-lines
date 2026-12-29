"use client";

import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface DisclosureProps {
  title: string;
  /** Decoration before the title. */
  icon?: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Mounted only while open, so it can wait until then to load anything. */
  children: ReactNode;
  className?: string;
}

/** A bar that shows more when pressed. For something useful that not everyone needs. */
export function Disclosure({
  title,
  icon,
  open,
  onOpenChange,
  children,
  className,
}: DisclosureProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("rounded-lg border border-border", className)}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? `${id}-content` : undefined}
          onClick={() => onOpenChange(!open)}
          className="flex w-full items-center gap-2 rounded-lg px-4 py-3 text-left font-medium hover:bg-surface-hover"
        >
          {icon && (
            <span aria-hidden className="*:size-5">
              {icon}
            </span>
          )}
          <span id={`${id}-title`} className="grow">
            {title}
          </span>
          <ChevronDown
            aria-hidden
            className={cn("size-5 transition-transform", open && "rotate-180")}
          />
        </button>
      </h3>
      {open && (
        <div id={`${id}-content`} className="px-4 pt-1 pb-4">
          {children}
        </div>
      )}
    </section>
  );
}
