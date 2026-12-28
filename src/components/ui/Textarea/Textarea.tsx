"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

export interface TextareaProps extends ComponentProps<"textarea"> {
  label: string;
  hint?: string;
}

/** Several lines of text. Use Input for one line. */
export function Textarea({
  label,
  hint,
  id,
  rows = 3,
  className,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={textareaId} className="text-sm font-medium">
        {label}
      </label>
      {/* iPhones zoom in on fields with text smaller than 16px. */}
      <textarea
        id={textareaId}
        rows={rows}
        aria-describedby={hint ? `${textareaId}-hint` : undefined}
        className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm placeholder:text-text-muted disabled:cursor-not-allowed disabled:opacity-50 max-md:text-base"
        {...props}
      />
      {hint && (
        <p id={`${textareaId}-hint`} className="text-xs text-text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
