"use client";

import { useState, type FormEvent } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { NAME_LENGTH, NO_DETAILS, NOTE_LENGTH } from "@/domain/routeDetails";
import type { Route, RouteDetails } from "@/domain/types";

export interface NameAndNoteProps {
  route: Route;
  /** Resolves with what went wrong, or nothing once saved. */
  onSave: (changes: Partial<RouteDetails>) => Promise<string | undefined>;
}

/** A button that opens a form to rename a route or write a note about it. */
export function NameAndNote({ route, onSave }: NameAndNoteProps) {
  const details = route.details ?? NO_DETAILS;
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setProblem(undefined);
    const result = await onSave({
      name: String(form.get("name")).trim(),
      note: String(form.get("note")).trim(),
    });
    setSaving(false);
    setProblem(result);
    // Stays open after a problem, so that nothing typed is lost.
    if (!result) setEditing(false);
  }

  return (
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
        {problem && (
          <p role="alert" className="text-sm text-danger">
            {problem}
          </p>
        )}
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
  );
}
