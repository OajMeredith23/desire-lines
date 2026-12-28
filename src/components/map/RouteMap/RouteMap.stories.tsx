import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { useState } from "react";
import { fixtureRoutes } from "@/fixtures/routes";
import { RouteMap } from "./RouteMap";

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
  args: { routes: fixtureRoutes, onSelect: fn(), onHover: fn() },
} satisfies Meta<typeof RouteMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneColour: Story = {};
export const BySport: Story = { args: { colorBy: "sport" } };
export const Selected: Story = { args: { colorBy: "sport", selectedIds: ["seat-run"] } };
/** Several routes share the clicked spot, which is marked with a ring. */
export const Place: Story = {
  args: {
    colorBy: "sport",
    selectedIds: ["canal-commute", "long-run"],
    place: { centre: [-3.25003, 55.92865], radius: 25 },
  },
};
export const Hovered: Story = { args: { hoveredId: "coast-century" } };
/** Hovering picks out one of several selected routes. */
export const PlaceHovered: Story = {
  args: { ...Place.args, hoveredId: "long-run" },
};
export const Empty: Story = { args: { routes: [] } };
/** Click the line to select it, or the background to clear the selection. */
export const Interactive: Story = {
  args: {
    routes: [
      {
        id: "straight",
        name: "Straight line",
        sport: "ride",
        activityIds: [],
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
