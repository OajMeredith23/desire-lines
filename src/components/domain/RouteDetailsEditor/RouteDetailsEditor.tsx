"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { NO_DETAILS } from "@/domain/routeDetails";
import type { Route, RouteDetails } from "@/domain/types";
import { cn } from "@/lib/cn";
import { NameAndNote } from "../NameAndNote";
import { SurfacePicker } from "../SurfacePicker";

export interface RouteDetailsEditorProps {
  route: Route;
  /** Resolves with what went wrong, or nothing once saved. */
  onSave: (changes: Partial<RouteDetails>) => Promise<string | undefined>;
}

/**
 * Marks a route as a favourite, names it, adds a note, says if it is road or gravel or keeps
 * it out of ideas.
 */
export function RouteDetailsEditor({ route, onSave }: RouteDetailsEditorProps) {
  const details = route.details ?? NO_DETAILS;
  const [problem, setProblem] = useState<string>();

  async function save(changes: Partial<RouteDetails>) {
    setProblem(undefined);
    setProblem(await onSave(changes));
  }

  return (
    <div className="flex flex-col gap-3">
      {details.note && (
        <p className="rounded-md bg-surface-sunken p-3 text-sm break-words whitespace-pre-line">
          {details.note}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          aria-pressed={details.favourite}
          onClick={() => save({ favourite: !details.favourite })}
        >
          <Star
            aria-hidden
            className={cn("size-4", details.favourite && "fill-current text-accent")}
          />
          Favourite
        </Button>
        <NameAndNote route={route} onSave={onSave} />
      </div>
      <SurfacePicker
        value={details.surface}
        onValueChange={(surface) => save({ surface })}
      />
      <Checkbox
        label="Don't suggest this route"
        checked={details.hidden}
        onCheckedChange={(hidden) => save({ hidden })}
      />
      {problem && (
        <p role="alert" className="text-sm text-danger">
          {problem}
        </p>
      )}
    </div>
  );
}
