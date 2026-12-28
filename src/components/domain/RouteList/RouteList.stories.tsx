import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { filterRoutes, NO_FILTERS } from "@/domain/filterRoutes";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { RouteList } from "./RouteList";

const matches = filterRoutes(fixtureRoutes, fixtureActivities, NO_FILTERS);

const meta = {
  title: "Domain/RouteList",
  component: RouteList,
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
  args: { matches, onSelect: fn(), onHover: fn() },
} satisfies Meta<typeof RouteList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Highlighted: Story = { args: { hoveredId: matches[1].route.id } };
export const Empty: Story = { args: { matches: [] } };
