import type { ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export interface ConnectAccountCardProps {
  /** Platform name, such as "Strava". */
  name: string;
  description: string;
  status: "available" | "connected" | "coming-soon";
  /**
   * The connect or disconnect control. For Strava, pass its official
   * "Connect with Strava" button, which its brand guidelines require.
   */
  action?: ReactNode;
}

export function ConnectAccountCard({
  name,
  description,
  status,
  action,
}: ConnectAccountCardProps) {
  return (
    <section
      aria-label={name}
      className="flex w-full max-w-md items-center gap-4 rounded-lg border border-border p-4"
    >
      <div className="grow">
        <div className="flex items-center gap-2">
          <h3 className="font-medium">{name}</h3>
          {status === "connected" && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
              <CircleCheck aria-hidden className="size-3.5" />
              Connected
            </span>
          )}
          {status === "coming-soon" && <Badge>Coming soon</Badge>}
        </div>
        <p className="text-sm text-text-muted">{description}</p>
      </div>
      {action}
    </section>
  );
}
