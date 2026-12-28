import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { fixtureActivities } from "@/fixtures/routes";
import { PlacePanel } from "./PlacePanel";

const meta = {
  title: "Domain/PlacePanel",
  component: PlacePanel,
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
  args: {
    activities: fixtureActivities.slice(4, 8),
    routeCount: 2,
    onBack: fn(),
    onOpen: fn(),
  },
} satisfies Meta<typeof PlacePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SeveralRoutes: Story = {};
export const OneActivity: Story = {
  args: { activities: fixtureActivities.slice(0, 1), routeCount: 1 },
};
