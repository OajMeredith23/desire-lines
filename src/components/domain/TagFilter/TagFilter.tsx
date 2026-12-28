"use client";

import { Chip } from "@/components/ui/Chip";
import { TAG_LABELS } from "@/domain/labels";
import { TAGS, type Tag } from "@/domain/types";

export interface TagFilterProps {
  /** Tags to offer. Defaults to all of them. */
  options?: readonly Tag[];
  value: readonly Tag[];
  onValueChange: (value: Tag[]) => void;
}

/** Shows activities with any of the chosen tags. */
export function TagFilter({ options = TAGS, value, onValueChange }: TagFilterProps) {
  return (
    <div role="group" aria-label="Tags" className="flex flex-wrap gap-2">
      {options.map((tag) => (
        <Chip
          key={tag}
          selected={value.includes(tag)}
          onSelectedChange={(selected) =>
            onValueChange(TAGS.filter((t) => (t === tag ? selected : value.includes(t))))
          }
        >
          {TAG_LABELS[tag]}
        </Chip>
      ))}
    </div>
  );
}
