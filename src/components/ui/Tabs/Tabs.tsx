"use client";

import type { ReactNode } from "react";
import { Tabs as Radix } from "radix-ui";
import { cn } from "@/lib/cn";

export interface TabItem {
  value: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  /** Names the group of tabs for screen readers. */
  label: string;
  items: readonly TabItem[];
  defaultValue?: string;
  className?: string;
}

/** Switches between views of the same subject. */
export function Tabs({ label, items, defaultValue, className }: TabsProps) {
  return (
    <Radix.Root defaultValue={defaultValue ?? items[0]?.value} className={cn(className)}>
      <Radix.List aria-label={label} className="flex gap-4 border-b border-border">
        {items.map((item) => (
          <Radix.Trigger
            key={item.value}
            value={item.value}
            className="-mb-px h-10 border-b-2 border-transparent text-sm font-medium text-text-muted hover:text-text data-[state=active]:border-accent data-[state=active]:text-text"
          >
            {item.label}
          </Radix.Trigger>
        ))}
      </Radix.List>
      {items.map((item) => (
        <Radix.Content key={item.value} value={item.value} className="pt-4">
          {item.content}
        </Radix.Content>
      ))}
    </Radix.Root>
  );
}
