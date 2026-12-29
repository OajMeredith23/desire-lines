import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { filterRoutes, NO_FILTERS } from "@/domain/filterRoutes";
import { fixtureActivities, fixtureRoutes } from "@/fixtures/routes";
import { RoutePanel } from "./RoutePanel";

const matches = filterRoutes(fixtureRoutes, fixtureActivities, NO_FILTERS);

const meta = {
  title: "Domain/RoutePanel",
  component: RoutePanel,
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
  args: { match: matches[0], onBack: fn() },
} satisfies Meta<typeof RoutePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ManyActivities: Story = {};
/** Imported routes can be sent to a bike computer. */
export const Downloadable: Story = { args: { gpxUrl: "#" } };
export const OneActivity: Story = {
  args: { match: { ...matches[0], activities: matches[0].activities.slice(0, 1) } },
};
