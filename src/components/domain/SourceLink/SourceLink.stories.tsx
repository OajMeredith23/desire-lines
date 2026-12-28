import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SourceLink } from "./SourceLink";

const meta = {
  title: "Domain/SourceLink",
  component: SourceLink,
  args: {
    source: "strava",
    href: "https://www.strava.com/activities/1",
    activityName: "Morning commute",
  },
} satisfies Meta<typeof SourceLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Strava: Story = {};
