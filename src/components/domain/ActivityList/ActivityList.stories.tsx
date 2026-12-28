import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fixtureActivities } from "@/fixtures/routes";
import { ActivityList } from "./ActivityList";

const meta = {
  title: "Domain/ActivityList",
  component: ActivityList,
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
  args: { activities: fixtureActivities.slice(0, 3) },
} satisfies Meta<typeof ActivityList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
