# Desire Lines

Everywhere you've been, on one map. Desire Lines will import activities from Strava, and
later Komoot and Garmin, group them into routes and let you filter and explore them.

**Status:** stage 1. The design system and the main screen are built and run on invented
data. No account can be connected yet.

## Run it

You need the Node version in `.nvmrc` (`nvm use`).

```sh
npm install
npm run dev         # the app, http://localhost:3000
npm run storybook   # the design system, http://localhost:6006
```

## Check it

```sh
npm run check       # formatting, lint, types and unit tests

npx playwright install chromium   # once
npm run build && npm run build-storybook
npm run test:e2e    # the app, accessibility of every story, screenshots
```

Playwright tests the production builds, so rebuild after a change. Screenshot baselines are
made on macOS and are skipped in CI. After an intended visual change, update them and
review the images before committing:

```sh
npx playwright test --project=visual --update-snapshots
```

## Find your way around

| Path             | Contents                                               |
| ---------------- | ------------------------------------------------------ |
| `src/styles`     | Design tokens                                          |
| `src/components` | Components: `ui`, `domain`, `map`, `layout`            |
| `src/domain`     | Activities, routes, filtering and formatting. No React |
| `src/features`   | Screens assembled from components                      |
| `src/fixtures`   | Invented data                                          |
| `src/docs`       | Storybook foundation pages                             |
| `e2e`            | Playwright tests                                       |

The basemap comes from [OpenFreeMap](https://openfreemap.org) and needs no key. To change
provider, edit `src/components/map/mapConfig.ts`.

## Next

1. Connect one Strava account and import real activities
2. Accounts and storage with Supabase
3. Komoot and Garmin
