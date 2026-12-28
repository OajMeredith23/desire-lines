"use client";

import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends ComponentProps<"input"> {
  label: string;
  /** Hides the label visually. Screen readers still announce it. */
  hideLabel?: boolean;
  hint?: string;
  /** Marks the field invalid and explains how to fix it. */
  error?: string;
}

export function Input({
  label,
  hideLabel,
  hint,
  error,
  id,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const message = error ?? hint;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={inputId}
        className={cn("text-sm font-medium", hideLabel && "sr-only")}
      >
        {label}
      </label>
      {/* iPhones zoom in on fields with text smaller than 16px. */}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${inputId}-message` : undefined}
        className={cn(
          "h-10 w-full rounded-md border bg-surface px-3 text-sm placeholder:text-text-muted max-md:text-base",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error ? "border-danger" : "border-border-strong",
        )}
        {...props}
      />
      {message && (
        <p
          id={`${inputId}-message`}
          className={cn("text-xs", error ? "text-danger" : "text-text-muted")}
        >
          {message}
        </p>
      )}
    </div>
  );
}
