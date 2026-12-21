# AI safety protest tracker

Write pages in Markdown, with TypeScript and plain CSS available for
browser interactions. Vite renders Markdown to HTML during development and builds;
the published content works without JavaScript. No backend or external service
is required.

## Start

Use Node.js 24 (`nvm use` if you use nvm), then:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Edit `content/index.md` to write the homepage;
saving refreshes the preview.

## Write content

`content/index.md` supports headings, paragraphs, links, images, lists, quotes,
fenced code blocks, and tables. Replace the starter text with your own content:

```md
# My website

A paragraph with **emphasis** and a [link](https://example.com).

## A section

- First item
- Second item
```

Every top-level `content/*.md` file with a lowercase, hyphen-separated filename
becomes an HTML page. `content/index.md` is the homepage; for example,
`content/state-senate.md` becomes `state-senate.html`. Link to pages with relative
HTML paths such as `[State Senate](./state-senate.html)`.

Start each page with a plain-text `# Heading`: this supplies its visible heading
and browser title. All pages share `index.html` as their document shell, including
description and language. YAML front matter and nested content directories are
not enabled. Saving, adding, or removing Markdown pages refreshes the preview.

Section headings (`##` through `######`) automatically create a table of contents
with links to their heading anchors. It appears as right-aligned plain text, with
a 20px gap to the left of the centered content on screens at least 1200px wide,
and above the content on smaller
screens. Pages without section headings omit it. Both links and content work
without JavaScript. Repeated headings receive unique anchor suffixes.

Put images and downloads in `public/`. For example, `public/images/photo.jpg` can
be referenced with `![Description](./images/photo.jpg)`. Use relative paths to
support hosting under a subdirectory.

Style the rendered Markdown in `src/styles.css`. For custom interactive elements,
include HTML in the Markdown and attach behavior in `src/main.ts`:

```html
<button type="button" id="show-details" aria-expanded="false">Details</button>
<p id="details" hidden>More information.</p>
```

```ts
const button = document.querySelector<HTMLButtonElement>('#show-details');
const details = document.querySelector<HTMLElement>('#details');

button?.addEventListener('click', () => {
  if (!details) return;
  details.hidden = !details.hidden;
  button.setAttribute('aria-expanded', String(!details.hidden));
});
```

Markdown is parsed by [Marked](https://marked.js.org/) in `vite.config.ts`, not
shipped as a browser dependency. Raw HTML is supported for repository-authored
content; this is not a pipeline for untrusted user submissions. Keep the
`<!-- page-content -->` marker in `index.html` where the content should appear.

## Tracker data

The site lists AI safety protests and the activist groups organizing them. All
listings live in `data/events.json` and `data/groups.json`; see
[data/README.md](data/README.md) for fields and sources. Run
`npm run data:check` to validate them offline. The full check includes it.

The Markdown markers `<!-- tracker:events -->`, `<!-- tracker:groups -->` and
`<!-- tracker:calendars -->` insert lists rendered from these files during
development and builds. Every listing is readable without JavaScript. With
JavaScript, `src/tracker.ts` adds the next-protest card, the
upcoming/past/all switch (decided by the visitor's local date, so past events
never need removing), search, and country and group filters.

Visitors suggest events and groups through the GitHub issue forms in
`.github/ISSUE_TEMPLATE/`, linked from the Suggest page. Add accepted
suggestions to the JSON files by hand.

## Verify

Install the browser once, then run the full check:

```sh
npx playwright install chromium
npm run check
```

The check verifies formatting and TypeScript, builds the site, and tests the
production output in desktop and mobile Chromium, including reading the Markdown
without JavaScript. Run it locally before pushing; there is no hosted CI.

Playwright is pinned to 1.57.0 for compatibility with this workspace's macOS 13.
When upgrading it, verify browser support on the development machine.

For individual steps:

```sh
npm run format
npm run typecheck
npm run build
npm test
npm run test:ui
```

Build before running tests directly: Playwright launches the production preview
on port 4173, which must be available. Extend `tests/smoke.spec.ts` or add behavior
tests as features are introduced.

## Deploy

```sh
npm run deploy
```

This validates the data, builds the site and commits `dist/` to the `deploy`
branch, which GitHub Pages serves at https://felixmo42.github.io/vole/. Commit
your changes first: the deploy refuses to run with uncommitted work, so every
deploy matches a commit. Each deploy adds a commit to `deploy`; nothing is
force-pushed. Run `npm run check` beforehand to also run the browser tests.

To preview the production build locally, run `npm run build` and then
`npm run preview`. Asset paths are relative, so the site works under `/vole/`.
Browser code is public; never include credentials in it.

## Working with agents

`AGENTS.md` gives coding agents the repository structure, constraints, commands,
and verification expectations. `docs/PLAN.md` is a lightweight place to track
substantial tasks and acceptance criteria. The lockfile, strict TypeScript,
Prettier and browser checks provide reproducible feedback without requiring
a specific agent platform or account.
