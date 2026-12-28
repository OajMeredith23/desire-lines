import { useMemo } from "react";
import type { Position } from "@/domain/types";
import { cn } from "@/lib/cn";

const SIZE = 100;
const MARGIN = 8;
/** Points closer together than this look the same at this size. */
const SMALLEST_STEP = 0.5;

export interface RouteThumbnailProps {
  geometry: readonly Position[];
  className?: string;
}

/**
 * The shape of a route, north up, with a dot at its start. A plain drawing, as several live
 * maps at once would be slow on a phone. Hidden from screen readers: name the route beside it.
 */
export function RouteThumbnail({ geometry, className }: RouteThumbnailProps) {
  const points = useMemo(() => toPoints(geometry), [geometry]);
  if (points.length === 0) return null;
  const [[x, y]] = points;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={cn("rounded-md bg-surface-sunken text-route", className)}
    >
      <polyline
        points={points.map((point) => point.join()).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={x} cy={y} r={3} fill="currentColor" />
    </svg>
  );
}

/** Fits the path into the drawing, leaving out points too close together to see. */
function toPoints(path: readonly Position[]): Position[] {
  if (path.length === 0) return [];
  // Web Mercator, so the shape matches the main map.
  const flat = path.map(([lng, lat]): Position => {
    const radians = Math.PI / 180;
    return [lng * radians, -Math.log(Math.tan(Math.PI / 4 + (lat * radians) / 2))];
  });
  const [minX, maxX] = extent(flat.map(([x]) => x));
  const [minY, maxY] = extent(flat.map(([, y]) => y));
  const scale = (SIZE - 2 * MARGIN) / (Math.max(maxX - minX, maxY - minY) || 1);
  const round = (n: number) => Math.round(n * 10) / 10;
  const fitted = flat.map(([x, y]): Position => [
    round(SIZE / 2 + (x - (minX + maxX) / 2) * scale),
    round(SIZE / 2 + (y - (minY + maxY) / 2) * scale),
  ]);

  const kept = [fitted[0]];
  for (const point of fitted) {
    const [x, y] = kept[kept.length - 1];
    if (Math.hypot(point[0] - x, point[1] - y) >= SMALLEST_STEP) kept.push(point);
  }
  return kept;
}

function extent(values: readonly number[]): [min: number, max: number] {
  return values.reduce<[number, number]>(
    ([min, max], value) => [Math.min(min, value), Math.max(max, value)],
    [Infinity, -Infinity],
  );
}
