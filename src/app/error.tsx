"use client";

import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center">
      <EmptyState
        icon={<CircleAlert />}
        title="Your routes could not be loaded"
        description="The saved activities may be damaged. Running the import again rebuilds them."
        action={<Button onClick={() => retry()}>Try again</Button>}
      />
    </main>
  );
}
