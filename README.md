# Desire Lines

Everywhere you've been, on one map. Desire Lines imports your activities, groups them into
routes and lets you filter and explore them.

**Status:** the design system and the main screen run on invented data. Garmin activities can
be imported, but are not shown yet.

## Run it

You need the Node version in `.nvmrc` (`nvm use`).

```sh
npm install
npm run dev         # the app, http://localhost:3000
npm run storybook   # the design system, http://localhost:6006
```

## Import from Garmin

Create a key on [Garmin Connect](https://connect.garmin.com/app/settings/personalApiToken)
and put it in `.env.local` as `GARMIN_API_KEY=...`. Then:

```sh
npm run import:garmin
```

This saves your outdoor activities in `.data/`, which Git ignores. Later runs fetch only what
is new. The key is for your own data and expires after a year at most.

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
| `src/garmin`     | Reading activities from Garmin                         |
| `src/fixtures`   | Invented data                                          |
| `src/docs`       | Storybook foundation pages                             |
| `e2e`            | Playwright tests                                       |

The basemap comes from [OpenFreeMap](https://openfreemap.org) and needs no key. To change
provider, edit `src/components/map/mapConfig.ts`.

## Next

1. Group repeat trips into routes and show them
2. Accounts and storage with Supabase
3. Other sources, such as Strava and Komoot
