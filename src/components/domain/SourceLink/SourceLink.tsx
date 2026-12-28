import { Link } from "@/components/ui/Link";
import { SOURCE_LABELS } from "@/domain/labels";
import type { Source } from "@/domain/types";

export interface SourceLinkProps {
  source: Source;
  href: string;
  /** Tells screen readers which activity this link is for. */
  activityName: string;
}

/** Strava's brand guidelines fix the wording: "View on Strava". */
export function SourceLink({ source, href, activityName }: SourceLinkProps) {
  return (
    <Link href={href} external className="text-sm">
      View on {SOURCE_LABELS[source]}
      <span className="sr-only">({activityName})</span>
    </Link>
  );
}
