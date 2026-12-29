# Desire Lines

Everywhere you've been, on one map. Desire Lines imports your activities, groups them into
routes and lets you filter and explore them.

**Status:** shows your own Garmin activities, on your own computer. Until you import some, it
shows invented routes.

## Run it

You need the Node version in `.nvmrc` (`nvm use`).

```sh
npm install
npm run dev         # the app, http://localhost:3000
npm run storybook   # the design system, http://localhost:6006
```

## Import from Garmin

Create a key on [Garmin Connect](https://connect.garmin.com/app/settings/personalApiToken)
and put it in `.env.local` as `GARMIN_API_KEY=...`. Restart the app, then press **Sync**.

Your bike rides are saved in `.data/`, which Git ignores. The first sync can take
several minutes. Later ones fetch only what is new. To see progress and totals, run
`npm run import:garmin` in a terminal and reload the app.

Elevation graphs come from the heights in your recordings. If you imported rides before the
graphs were added, sync once more to see them. Nothing is downloaded again.

The key is for your own data and expires after a year at most.

## Where shall I ride?

Choose a riding time or a distance to see three routes you have ridden before. Favourites
come first, then the rest, each with the one ridden longest ago first. You can ask for only
the routes you have marked as road, or as gravel. Only routes that start within 5 km of
where most of your rides begin are offered, unless you include those further away. The rules
are in `src/domain/suggestRoutes.ts`.

Open **Forecast** there to see the weather for today and tomorrow, in blocks of three hours of
daylight. It never changes which routes are offered. It comes from
[Open-Meteo](https://open-meteo.com), which is free for personal use and needs no key. When
you open it, the computer running the app sends the place where most of your rides begin,
rounded to 0.1 of a degree, which is up to about 7 km away in the UK. Nothing else about your
rides is sent.

## Favourites, names and notes

A route's page lets you mark it as a favourite, give it a name and note, mark it as road or
gravel, or keep it out of ride ideas. These are saved in `.data/route-details.json`. Imports
never change them.

To go through many at once, press **Review your routes**. It shows one at a time, starting with
the most ridden, and carries on where you stopped.

A copy is kept in `.data/backups` for each of the last 30 days with a change. For a copy
somewhere else, use **Download favourites and notes** below the route list. To restore one,
stop the app, replace `.data/route-details.json` with it, then start the app again.

## Follow a route on a bike computer

Open a route and press **Download GPX**. Import the file into Garmin Connect as a course, then
send the course to your device.

The file holds the full recording of the most recent ride on that route, with heights. It leaves
out times, heart rate and other sensor data. It does show where the ride began and ended, so
think before sharing one that starts at home.

## Open it from other devices

`npm run dev` and `npm start` accept connections only from the computer they run on. Started any
other way, the app needs a passcode of at least six characters and will not start without one:

```sh
DESIRE_LINES_PASSCODE=...   # in .env.local, or passed in when a container starts
```

Each device asks for it once and is then remembered for up to 400 days. **Forget all devices**,
below the route list, signs them all out. So does changing the passcode. After five wrong
attempts, each further one has to wait longer.

**Use it only on a network you trust, such as at home.** The connection is not encrypted, so
someone on the same network with the right tools could read the passcode and your rides as
they pass. Do not open the app to the internet or to public Wi-Fi.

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
| `src/details`    | Storing favourites, names and notes                    |
| `src/weather`    | Reading the forecast                                   |
| `src/access`     | The passcode and remembered devices                    |
| `src/fixtures`   | Invented data                                          |
| `src/docs`       | Storybook foundation pages                             |
| `e2e`            | Playwright tests                                       |

The basemap comes from [OpenFreeMap](https://openfreemap.org) and needs no key. To change
provider, edit `src/components/map/mapConfig.ts`.

## Next

1. Accounts and storage with Supabase
2. Other sources, such as Strava and Komoot
