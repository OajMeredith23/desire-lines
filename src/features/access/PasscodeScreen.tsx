"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export interface PasscodeScreenProps {
  /** Resolves with what is wrong, or nothing once this device is remembered. */
  onSignIn: (previous: string | undefined, form: FormData) => Promise<string | undefined>;
}

/** Shown instead of everything else until this device is known. */
export function PasscodeScreen({ onSignIn }: PasscodeScreenProps) {
  const [problem, submit, checking] = useActionState(onSignIn, undefined);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!checking) field.current?.focus();
  }, [checking]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <h1 className="font-semibold tracking-tight">Desire Lines</h1>
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-xs grow flex-col justify-center gap-4 p-4 pb-24">
        <form action={submit} className="flex flex-col gap-4">
          <Input
            ref={field}
            name="passcode"
            type="password"
            label="Passcode"
            autoComplete="current-password"
            required
            error={checking ? undefined : problem}
            hint="You only need it once on this device."
          />
          <Button type="submit" variant="primary" loading={checking}>
            Open
          </Button>
        </form>
        {/* The field describes the problem, but does not announce it. */}
        <p role="status" className="sr-only">
          {!checking && problem}
        </p>
      </main>
    </div>
  );
}
