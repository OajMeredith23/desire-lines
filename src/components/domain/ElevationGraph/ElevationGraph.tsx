"use client";

import { useState, type PointerEvent } from "react";
import { describeProfile, heightAt, heightRange } from "@/domain/elevation";
import { formatDistance, formatElevation } from "@/domain/format";
import type { ProfilePoint, Units } from "@/domain/types";
import { cn } from "@/lib/cn";

/** Metres. Less than this fills only part of the graph, so that flat routes look flat. */
const SMALLEST_SPAN = 100;
const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];

export interface ElevationGraphProps {
  /** At least two points. Leave the graph out when a route has none. */
  profile: readonly ProfilePoint[];
  /** `small` is only a shape. `large` has scales, and reads out any point along it. */
  size?: "small" | "large";
  /** `large` only. Called with the distance being read out, or null when none is. */
  onRead?: (distance: number | null) => void;
  units?: Units;
}

/** Height along a route, with the same information in words. */
export function ElevationGraph({
  profile,
  size = "large",
  onRead,
  units,
}: ElevationGraphProps) {
  const [low, high] = heightRange(profile);
  const length = profile[profile.length - 1][0];
  const heightStep = stepFor(Math.max(high - low, SMALLEST_SPAN), 4);
  const bottom = Math.floor(low / heightStep) * heightStep;
  // Not rounded up to a label, which could leave half of the graph empty.
  const top = Math.max(high, bottom + SMALLEST_SPAN);
  const across = (distance: number) => (distance / length) * 100;
  const down = (height: number) => (1 - (height - bottom) / (top - bottom)) * 100;

  const line = profile.map(([along, height]) => `${across(along)},${down(height)}`);
  const summary = describeProfile(profile, units);
  const range = `${formatElevation(low, units)} to ${formatElevation(high, units)}`;
  const drawing = (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full overflow-visible text-route"
    >
      <polygon
        points={`0,100 ${line.join(" ")} 100,100`}
        fill="currentColor"
        fillOpacity={0.1}
      />
      <polyline
        points={line.join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth={size === "small" ? 1.5 : 2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );

  if (size === "small") {
    return (
      <div>
        <div className="relative h-10 border-b border-border">{drawing}</div>
        <p className="mt-1 text-xs text-text-muted tabular-nums">
          <span className="sr-only">Height </span>
          {range}
          <span className="sr-only">. {summary}</span>
        </p>
      </div>
    );
  }

  const distances = multiples(stepFor(length / 1000, 4) * 1000, 0, length);
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-sm">
        <span className="font-medium">Elevation</span>
        <span className="block text-text-muted">
          {range}. {summary}
        </span>
      </figcaption>
      <div className="mt-1 flex gap-2 text-xs text-text-muted tabular-nums">
        <div aria-hidden className="relative w-12">
          {multiples(heightStep, bottom, top).map((height) => (
            <span
              key={height}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${down(height)}%` }}
            >
              {formatElevation(height, units)}
            </span>
          ))}
        </div>
        <div className="relative h-32 min-w-0 grow">
          {multiples(heightStep, bottom, top).map((height) => (
            <div
              key={height}
              className="absolute inset-x-0 border-t border-border"
              style={{ top: `${down(height)}%` }}
            />
          ))}
          {drawing}
          <Readout
            length={length}
            heightAt={(distance) => heightAt(profile, distance)}
            down={down}
            onRead={onRead}
            units={units}
          />
        </div>
      </div>
      <div
        aria-hidden
        className="relative ml-14 h-4 text-xs text-text-muted tabular-nums"
      >
        {distances.map((distance) => (
          <span
            key={distance}
            className={cn(
              "absolute whitespace-nowrap",
              // Kept inside the graph at both ends.
              across(distance) > 90
                ? "-translate-x-full"
                : distance > 0 && "-translate-x-1/2",
            )}
            style={{ left: `${across(distance)}%` }}
          >
            {formatDistance(distance, units).replace(".0 ", " ")}
          </span>
        ))}
      </div>
    </figure>
  );
}

interface ReadoutProps {
  length: number;
  heightAt: (distance: number) => number;
  /** Where a height is, as a percentage from the top. */
  down: (height: number) => number;
  onRead: ElevationGraphProps["onRead"];
  units?: Units;
}

/** An invisible slider over the graph, so that touch and arrow keys work as well as hover. */
function Readout({ length, heightAt, down, onRead, units }: ReadoutProps) {
  const [distance, setDistance] = useState(0);
  const [showing, setShowing] = useState(false);
  const height = heightAt(distance);
  const share = distance / length;

  function show(next: number) {
    setDistance(next);
    setShowing(true);
    onRead?.(next);
  }

  function hide() {
    setShowing(false);
    onRead?.(null);
  }

  function follow(event: PointerEvent<HTMLInputElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const along = Math.max(0, Math.min(1, (event.clientX - left) / width));
    show(along * length);
  }

  return (
    <>
      <input
        type="range"
        aria-label="Distance along the route"
        aria-valuetext={`${formatDistance(distance, units)}, ${formatElevation(height, units)} high`}
        min={0}
        max={length}
        step={length / 100}
        value={distance}
        onChange={(event) => show(Number(event.target.value))}
        onFocus={() => show(distance)}
        onBlur={hide}
        onPointerDown={follow}
        onPointerMove={follow}
        onPointerLeave={(event) => {
          if (event.currentTarget !== document.activeElement) hide();
        }}
        // Still scrolls the page when a finger moves up or down.
        className="peer absolute inset-0 size-full cursor-crosshair touch-pan-y opacity-0"
      />
      <div className="pointer-events-none absolute -inset-1 rounded-sm outline-2 outline-focus peer-not-focus-visible:hidden" />
      {showing && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div
            className="absolute inset-y-0 w-px bg-border-strong"
            style={{ left: `${share * 100}%` }}
          />
          <div
            className="absolute size-2.5 -translate-1/2 rounded-full bg-route ring-2 ring-surface"
            style={{ left: `${share * 100}%`, top: `${down(height)}%` }}
          />
          <p
            className={cn(
              "absolute -top-1 rounded-sm border border-border bg-surface-raised px-2 py-1 whitespace-nowrap shadow-raised",
              share > 0.5 ? "-ml-2 -translate-x-full" : "ml-2",
            )}
            style={{ left: `${share * 100}%` }}
          >
            <span className="font-medium text-text">
              {formatElevation(height, units)}
            </span>{" "}
            at {formatDistance(distance, units)}
          </p>
        </div>
      )}
    </>
  );
}

/** A round step that divides the span into `most` parts or fewer. */
function stepFor(span: number, most: number): number {
  return STEPS.find((step) => span / step <= most) ?? STEPS[STEPS.length - 1];
}

function multiples(step: number, from: number, to: number): number[] {
  return Array.from(
    { length: Math.floor((to - from) / step) + 1 },
    (_, i) => from + i * step,
  );
}
