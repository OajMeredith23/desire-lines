import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fixtureActivities } from "@/fixtures/routes";
import { ActivityCard } from "./ActivityCard";

const meta = {
  title: "Domain/ActivityCard",
  component: ActivityCard,
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
  args: { activity: fixtureActivities[0] },
} satisfies Meta<typeof ActivityCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Tagged: Story = {};
export const Untagged: Story = {
  args: { activity: { ...fixtureActivities[0], tags: [] } },
};
export const Imperial: Story = { args: { units: "imperial" } };
export const LongNameManyTags: Story = {
  args: {
    activity: {
      ...fixtureActivities[0],
      name: "The very long way round because the canal path was closed again",
      tags: ["commute", "workout", "long"],
    },
  },
};
