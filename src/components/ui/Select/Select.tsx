"use client";

import { useId } from "react";
import { Select as Radix } from "radix-ui";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

export interface SelectProps<T extends string> {
  label: string;
  hideLabel?: boolean;
  options: readonly SelectOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}

/** Chooses one option. With two or three options, consider Tabs or Chips instead. */
export function Select<T extends string>({
  label,
  hideLabel,
  options,
  value,
  onValueChange,
  disabled,
  className,
}: SelectProps<T>) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span id={id} className={cn("text-sm font-medium", hideLabel && "sr-only")}>
        {label}
      </span>
      <Radix.Root
        value={value}
        onValueChange={(next) => onValueChange(next as T)}
        disabled={disabled}
      >
        <Radix.Trigger
          aria-labelledby={id}
          className="flex h-10 items-center justify-between gap-2 rounded-md border border-border-strong bg-surface px-3 text-sm hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Radix.Value />
          <Radix.Icon>
            <ChevronDown aria-hidden className="size-4 text-text-muted" />
          </Radix.Icon>
        </Radix.Trigger>
        <Radix.Portal>
          <Radix.Content
            position="popper"
            sideOffset={4}
            aria-labelledby={id}
            className="z-popover max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) animate-enter overflow-hidden rounded-md border border-border bg-surface-raised p-1 shadow-overlay"
          >
            <Radix.Viewport>
              {options.map((option) => (
                <Radix.Item
                  key={option.value}
                  value={option.value}
                  className="flex h-8 items-center justify-between gap-4 rounded-sm px-2 text-sm outline-none select-none data-[highlighted]:bg-surface-hover"
                >
                  <Radix.ItemText>{option.label}</Radix.ItemText>
                  <Radix.ItemIndicator>
                    <Check aria-hidden className="size-4 text-accent" />
                  </Radix.ItemIndicator>
                </Radix.Item>
              ))}
            </Radix.Viewport>
          </Radix.Content>
        </Radix.Portal>
      </Radix.Root>
    </div>
  );
}
