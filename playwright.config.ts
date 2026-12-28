import { defineConfig, devices } from "@playwright/test";

const APP = "http://localhost:3100";
const APP_IMPORTED = "http://localhost:3101";
const APP_SYNC = "http://localhost:3102";
const APP_DETAILS = "http://localhost:3103";
const STORYBOOK = "http://localhost:6106";

/**
 * Next also reads .env.local, which can hold a real key. These win over it, so that no
 * test can reach Garmin.
 */
const NOT_GARMIN = {
  GARMIN_API_KEY: "invented",
  GARMIN_API_URL: "http://localhost:3110",
};

/** Tests run against production builds: `npm run build` and `npm run build-storybook`. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 6,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { trace: "retain-on-failure", timezoneId: "Europe/London", locale: "en-GB" },
  projects: [
    {
      name: "app",
      testMatch: ["app.spec.ts", "app.ideas.spec.ts"],
      use: { ...devices["Desktop Chrome"], baseURL: APP },
    },
    {
      name: "app-imported",
      testMatch: "app.imported.spec.ts",
      use: { ...devices["Desktop Chrome"], baseURL: APP_IMPORTED },
    },
    {
      name: "app-sync",
      testMatch: "app.sync.spec.ts",
      use: { ...devices["Desktop Chrome"], baseURL: APP_SYNC },
    },
    {
      name: "app-details",
      testMatch: "app.details.spec.ts",
      use: { ...devices["Desktop Chrome"], baseURL: APP_DETAILS },
    },
    {
      name: "app-mobile",
      testMatch: "app.mobile.spec.ts",
      use: { ...devices["Pixel 7"], baseURL: APP },
    },
    {
      name: "storybook",
      testMatch: ["storybook/a11y.spec.ts", "storybook/map.spec.ts"],
      use: { ...devices["Desktop Chrome"], baseURL: STORYBOOK },
    },
    {
      // Baselines are drawn on macOS. Other systems render text differently.
      name: "visual",
      testMatch: "storybook/visual.spec.ts",
      use: { ...devices["Desktop Chrome"], baseURL: STORYBOOK },
    },
  ],
  webServer: [
    // DESIRE_LINES_DATA keeps the tests away from the real activities in .data.
    {
      command: "npx next start --hostname localhost -p 3100",
      url: APP,
      reuseExistingServer: false,
      env: { ...NOT_GARMIN, DESIRE_LINES_DATA: "e2e/data/none" },
    },
    {
      command: "npx next start --hostname localhost -p 3101",
      url: APP_IMPORTED,
      reuseExistingServer: false,
      env: { ...NOT_GARMIN, DESIRE_LINES_DATA: "e2e/data/imported" },
    },
    {
      command: "npx next start --hostname localhost -p 3102",
      url: APP_SYNC,
      reuseExistingServer: false,
      env: { ...NOT_GARMIN, DESIRE_LINES_DATA: "e2e/data/sync" },
    },
    {
      command: "npx next start --hostname localhost -p 3103",
      url: APP_DETAILS,
      reuseExistingServer: false,
      env: { ...NOT_GARMIN, DESIRE_LINES_DATA: "e2e/data/details" },
    },
    {
      command: "node scripts/serve-static.mjs storybook-static 6106",
      url: `${STORYBOOK}/index.json`,
      reuseExistingServer: false,
    },
  ],
});
