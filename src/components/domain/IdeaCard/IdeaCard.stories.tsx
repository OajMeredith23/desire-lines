import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { DEFAULT_GOAL } from "@/domain/rideGoal";
import { NO_DETAILS, withDetails } from "@/domain/routeDetails";
import type { Suggestion } from "@/domain/suggestRoutes";
import { fixtureRoutes } from "@/fixtures/routes";
import { IdeaCard } from "./IdeaCard";

const route = fixtureRoutes.find(({ name }) => name === "Pentlands loop")!;
const idea: Suggestion = {
  route,
  distance: 38_400,
  duration: 7260,
  elevationGain: 520,
  lastRidden: "2025-07-06T08:40:00",
  times: 3,
};

const meta = {
  title: "Domain/IdeaCard",
  component: IdeaCard,
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
  args: { idea, goal: DEFAULT_GOAL, onOpen: fn() },
} satisfies Meta<typeof IdeaCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const FavouriteGravelWithNote: Story = {
  args: {
    idea: {
      ...idea,
      route: withDetails(route, {
        ...NO_DETAILS,
        favourite: true,
        surface: "gravel",
        note: "Best clockwise. Café in the village shuts at three.",
      }),
    },
  },
};
/** While reviewing, with nothing asked for. */
export const WithoutGoal: Story = { args: { goal: undefined } };
/** Shown when too few routes match. */
export const ABitLonger: Story = {
  args: { idea: { ...idea, duration: 9600, misses: "over" } },
};
