import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { useState } from "react";
import type { Position } from "@/domain/types";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { RouteMap } from "./RouteMap";

const REPEATS = [1, 3, 10, 30, 60];
const rowPath = (row: number): Position[] => [
  [-3.3, 56 - row * 0.02],
  [-3.1, 56 - row * 0.02],
];

const meta = {
  title: "Map/RouteMap",
  component: RouteMap,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="h-120">
        <Story />
      </div>
    ),
  ],
  args: {
    routes: fixtureRoutes,
    activities: fixtureActivities,
    onSelect: fn(),
    onHover: fn(),
  },
} satisfies Meta<typeof RouteMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Selected: Story = { args: { selectedIds: ["seat-loop"] } };
/** A point being read out on the elevation graph. */
export const Spot: Story = {
  args: { selectedIds: ["seat-loop"], spot: [-3.158, 55.953] },
};
/** The clicked route is in front of the others that share the spot, marked with a ring. */
export const Place: Story = {
  args: {
    selectedIds: ["canal-commute"],
    behindIds: ["water-of-leith"],
    place: { centre: [-3.25003, 55.92865], radius: 25 },
  },
};
export const Hovered: Story = { args: { hoveredId: "coast-century" } };
/** Hovering picks out one of the routes behind. */
export const PlaceHovered: Story = {
  args: { ...Place.args, hoveredId: "water-of-leith" },
};
/** The same road travelled 1, 3, 10, 30 and 60 times, from top to bottom. */
export const Repeated: Story = {
  args: {
    routes: REPEATS.map((times, row) => ({
      id: `row-${row}`,
      name: `${times} times`,
      geometry: rowPath(row),
      activityIds: Array.from({ length: times }, (_, i) => `row-${row}-${i}`),
    })),
    activities: REPEATS.flatMap((times, row) =>
      Array.from({ length: times }, (_, i) => ({
        ...fixtureActivities[0],
        id: `row-${row}-${i}`,
        geometry: rowPath(row),
      })),
    ),
  },
};
export const Empty: Story = { args: { routes: [], activities: [] } };
/** Click the line to select it, or the background to clear the selection. */
export const Interactive: Story = {
  args: {
    routes: [
      {
        id: "straight",
        name: "Straight line",
        activityIds: ["straight-1"],
        geometry: [
          [-3.3, 55.9],
          [-3.1, 56],
        ],
      },
    ],
    activities: [
      {
        ...fixtureActivities[0],
        id: "straight-1",
        geometry: [
          [-3.3, 55.9],
          [-3.1, 56],
        ],
      },
    ],
  },
  render: function Render(args) {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    return (
      <div className="flex h-full flex-col">
        <p role="status" className="p-2 text-sm">
          Selected: {selectedId ?? "none"}
        </p>
        <div className="min-h-0 grow">
          <RouteMap
            {...args}
            selectedIds={selectedId ? [selectedId] : []}
            onSelect={setSelectedId}
          />
        </div>
      </div>
    );
  },
};
