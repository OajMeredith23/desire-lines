import type { ComponentProps } from "react";
import NextLink from "next/link";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/cn";

export interface LinkProps extends Omit<ComponentProps<"a">, "href"> {
  href: string;
  /** Opens in a new tab, and says so to screen readers. */
  external?: boolean;
}

const styles =
  "inline-flex items-center gap-1 rounded-sm text-accent underline underline-offset-3 hover:text-accent-hover";

export function Link({
  href,
  external = false,
  className,
  children,
  ...props
}: LinkProps) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(styles, className)}
        {...props}
      >
        {children}
        <ExternalLink aria-hidden className="size-3.5" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  return (
    <NextLink href={href} className={cn(styles, className)} {...props}>
      {children}
    </NextLink>
  );
}
