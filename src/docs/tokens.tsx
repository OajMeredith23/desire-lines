import type { ReactNode } from "react";

/** Helpers that draw token samples in the foundation pages. */
export function Swatches({ tokens }: { tokens: [name: string, use: string][] }) {
  return (
    <ul className="my-4 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
      {tokens.map(([name, use]) => (
        <li
          key={name}
          className="m-0 flex items-center gap-3 rounded-md bg-surface p-2 text-text"
        >
          <span
            className="size-10 shrink-0 rounded-md border border-border-strong"
            style={{ background: `var(--${name})` }}
          />
          <span className="text-sm">
            <strong className="block font-medium">{name}</strong>
            <span className="text-text-muted">{use}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Sample({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 flex flex-col gap-3 rounded-md border border-border bg-surface p-4 text-text">
      {children}
    </div>
  );
}
