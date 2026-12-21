# Development plan

## Objective

Repurpose the site as an AI safety protest tracker: a static list of protests
and marches, and a directory of the activist groups organizing them.

## Acceptance criteria

- Events and groups live in validated JSON under `data/`; every event names a
  known group and an https source link.
- The homepage lists every event without JavaScript. With JavaScript it shows
  the next upcoming protest and filters by upcoming/past/all (visitor's local
  date), free-text search, country and group.
- A groups page lists and searches every group and links their event calendars.
- A suggest page links to GitHub issue forms for new events and groups.
- The California legislator pages, datasets, scripts and tests are removed.
- Formatting, types, data tests and desktop/mobile browser tests pass.

## Verification

- `npm run check` passes: formatting, data validation (45 events, 31 groups)
  with 3 data tests, strict TypeScript, production build, and 22 desktop and
  mobile browser tests, including filters with a fixed clock and the no-JS
  listing.
- Checked the built homepage visually in a desktop browser.
