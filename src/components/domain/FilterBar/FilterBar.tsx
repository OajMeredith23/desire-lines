"use client";

import { Button } from "@/components/ui/Button";
import { hasActiveFilters, NO_FILTERS } from "@/domain/filterRoutes";
import { TAGS, type RouteFilters, type Tag, type Units } from "@/domain/types";
import { DateRangeFilter } from "../DateRangeFilter";
import { DistanceFilter } from "../DistanceFilter";
import { TagFilter } from "../TagFilter";

export interface FilterBarProps {
  value: RouteFilters;
  onValueChange: (value: RouteFilters) => void;
  /** Length of the longest activity, in metres. */
  longest: number;
  /** Tags to offer. With none, the tag filter is hidden. */
  tags?: readonly Tag[];
  units?: Units;
}

export function FilterBar({
  value,
  onValueChange,
  longest,
  tags = TAGS,
  units,
}: FilterBarProps) {
  return (
    <div role="group" aria-label="Filters" className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <DateRangeFilter
          value={value.days}
          onValueChange={(days) => onValueChange({ ...value, days })}
        />
        <DistanceFilter
          value={value.distance}
          longest={longest}
          units={units}
          onValueChange={(distance) => onValueChange({ ...value, distance })}
        />
      </div>
      {tags.length > 0 && (
        <TagFilter
          options={tags}
          value={value.tags}
          onValueChange={(chosen) => onValueChange({ ...value, tags: chosen })}
        />
      )}
      {hasActiveFilters(value) && (
        <Button
          size="sm"
          variant="ghost"
          className="-ml-3 self-start"
          onClick={() => onValueChange(NO_FILTERS)}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}
