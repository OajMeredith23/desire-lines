import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NO_DETAILS, withDetails } from "@/domain/routeDetails";
import { fixtureRoutes } from "@/fixtures/routes";
import { NameAndNote, type NameAndNoteProps } from "./NameAndNote";

const saves: NameAndNoteProps["onSave"] = async () => undefined;

const meta = {
  title: "Domain/NameAndNote",
  component: NameAndNote,
  args: { route: fixtureRoutes[0], onSave: saves },
} satisfies Meta<typeof NameAndNote>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = {
  args: {
    route: withDetails(fixtureRoutes[0], {
      ...NO_DETAILS,
      name: "Canal and back roads",
      note: "Great café at halfway. Muddy after rain.",
    }),
  },
};
/** Press Save to see the message. */
export const CannotSave: Story = {
  args: { onSave: async () => "This could not be saved. Try again." },
};
