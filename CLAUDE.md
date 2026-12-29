@AGENTS.md

# Desire Lines

Commands and folder layout are in README.md. Component rules are in
`src/docs/Contributing.mdx`.

- Use Node from `.nvmrc`. Jest and ESLint do not support Node 23.
- Components use semantic tokens only (`bg-surface`, `text-text-muted`). Tailwind's palette
  is disabled, so `bg-gray-100` silently does nothing.
- Every component folder has the component, stories, a test and `index.ts`.
- Jest tests must not import story files: Storybook packages are ESM-only.
- `maplibre-gl` is ESM-only and needs WebGL. Mock it in Jest; test drawing in Playwright.
- MapLibre's stylesheet is unlayered, so it overrides Tailwind classes on its container.
- `startedAt` is local wall-clock time with no zone. Compare its first ten characters; do
  not pass it through `Date`.
- Fixtures are invented. Never commit real GPS traces, tokens or Strava responses.
- Links to Strava must read "View on Strava".
- Call `isAllowed()` first in every page, Route Handler and Server Action. Hiding something on
  screen does not protect it.
- Send Open-Meteo only a place rounded by `roughly()`. The usual start is often the user's home.
- `.data/` holds real recordings of where the user goes. Do not read, print or commit it.
  Use `src/garmin/testFiles.ts` to make invented files instead.
- Set `DESIRE_LINES_DATA` to a test folder whenever you start the app yourself, so that it does
  not load `.data/`. Set `GARMIN_API_KEY=invented` and `GARMIN_API_URL=http://localhost:3110`
  too: Next reads the real key from `.env.local`, and pressing Sync would use it. Set
  `WEATHER_API_URL=http://localhost:3112`, so that ride ideas do not ask the real service. Set
  `DESIRE_LINES_LOCAL_ONLY=1` and `DESIRE_LINES_PASSCODE=` as well, or it asks for the real
  passcode. `next dev` and `next start` must keep `--hostname localhost`.
