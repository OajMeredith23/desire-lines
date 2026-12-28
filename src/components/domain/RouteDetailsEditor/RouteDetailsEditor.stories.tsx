import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { NO_DETAILS, withDetails } from "@/domain/routeDetails";
import type { RouteDetails } from "@/domain/types";
import { fixtureRoutes } from "@/fixtures/routes";
import { RouteDetailsEditor, type RouteDetailsEditorProps } from "./RouteDetailsEditor";

const [plain] = fixtureRoutes;
const filled: RouteDetails = {
  favourite: true,
  name: "Canal and back roads",
  note: "Great café at halfway. Muddy after rain.",
  hidden: false,
  surface: "gravel",
  reviewed: true,
};

const saves: RouteDetailsEditorProps["onSave"] = async () => undefined;

const meta = {
  title: "Domain/RouteDetailsEditor",
  component: RouteDetailsEditor,
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
  args: { route: plain, onSave: saves },
  render: function Render(args) {
    const [details, setDetails] = useState(args.route.details ?? NO_DETAILS);
    return (
      <RouteDetailsEditor
        route={withDetails(args.route, details)}
        onSave={async (changes) => {
          const problem = await args.onSave(changes);
          if (!problem) setDetails({ ...details, ...changes });
          return problem;
        }}
      />
    );
  },
} satisfies Meta<typeof RouteDetailsEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { route: withDetails(plain, filled) } };
/** Press anything to see the message. */
export const CannotSave: Story = {
  args: { onSave: async () => "This could not be saved. Try again." },
};
