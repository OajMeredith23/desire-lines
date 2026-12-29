import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FORECAST_NOON, fixtureForecast } from "@/fixtures/forecast";
import { Forecast } from "./Forecast";

const HOUR = 3_600_000;

const meta = {
  title: "Domain/Forecast",
  component: Forecast,
  decorators: [
    (Story) => (
      <div className="w-82">
        <Story />
      </div>
    ),
  ],
  args: { forecast: fixtureForecast, now: FORECAST_NOON - 5 * HOUR },
} satisfies Meta<typeof Forecast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Morning: Story = {};
/** Hours that have passed are left out. */
export const Afternoon: Story = { args: { now: FORECAST_NOON + 2.7 * HOUR } };
/** Starts on tomorrow, as there is no time left to ride today. */
export const Evening: Story = { args: { now: FORECAST_NOON + 7 * HOUR } };
