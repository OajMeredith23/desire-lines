import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const variants = {
  ghost: "hover:bg-surface-hover",
  outline: "border border-border-strong bg-surface-raised hover:bg-surface-hover",
};

const sizes = { sm: "size-8", md: "size-10" };

export interface IconButtonProps extends Omit<
  ComponentProps<"button">,
  "aria-label" | "children"
> {
  /** What the button does. Required, because an icon alone has no accessible name. */
  label: string;
  icon: ReactNode;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export function IconButton({
  label,
  icon,
  variant = "ghost",
  size = "md",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md text-text transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4.5",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  );
}
