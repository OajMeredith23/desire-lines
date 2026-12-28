"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { NAME_LENGTH, NO_DETAILS, NOTE_LENGTH } from "@/domain/routeDetails";
import type { Route, RouteDetails } from "@/domain/types";
import { cn } from "@/lib/cn";
import { SurfacePicker } from "../SurfacePicker";

export interface RouteDetailsEditorProps {
  route: Route;
  /** Resolves with what went wrong, or nothing once saved. */
  onSave: (changes: Partial<RouteDetails>) => Promise<string | undefined>;
}

/** Marks a route as a favourite, names it, adds a note, says if it is road or gravel or keeps it out of ideas. */
export function RouteDetailsEditor({ route, onSave }: RouteDetailsEditorProps) {
  const details = route.details ?? NO_DETAILS;
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function save(changes: Partial<RouteDetails>) {
    setProblem(undefined);
    const result = await onSave(changes);
    setProblem(result);
    return !result;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    setSaving(true);
    const saved = await save({
      name: String(form.get("name")).trim(),
      note: String(form.get("note")).trim(),
    });
    setSaving(false);
    // Stays open after a problem, so that nothing typed is lost.
    if (saved) setEditing(false);
  }

  const message = problem && (
    <p role="alert" className="text-sm text-danger">
      {problem}
    </p>
  );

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
        <Dialog
          open={editing}
          onOpenChange={(open) => {
            setEditing(open);
            setProblem(undefined);
          }}
          title="Name and note"
          trigger={
            <Button size="sm">
              <Pencil aria-hidden className="size-4" />
              Name and note
            </Button>
          }
        >
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Input
              name="name"
              label="Name"
              defaultValue={details.name}
              placeholder={route.recordedName ?? route.name}
              maxLength={NAME_LENGTH}
              hint="Leave empty to use the name from Garmin."
            />
            <Textarea
              name="note"
              label="Note"
              defaultValue={details.note}
              maxLength={NOTE_LENGTH}
              hint="Something to remember it by, such as a café or a muddy section."
            />
            {editing && message}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                Save
              </Button>
            </div>
          </form>
        </Dialog>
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
      {!editing && message}
    </div>
  );
}
