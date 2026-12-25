# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

- `data/events.json`: the source of truth, a hand-edited list of open source events (`{ version: 1, events: [...] }`). `data/events.schema.json` describes each field.
- `data/date_review.json`: notes from a fact-check of the dates (verdict, source URL and a note per event id). No code reads it.
- `website/`: the "Open Source Calendarium" site, a static React 19 + TypeScript app built with Vite.

## Commands

Run these from `website/` with Node 22.12 or newer (`nvm use` reads `.nvmrc`):

```
npm install
npm run dev          # sync data, then start Vite
npm run build        # sync data, run tsc -b, vite build, prerender -> dist/
npm test             # Vitest (only src/**/*.test.ts)
npm run typecheck
npx vitest run -t "wraps around"   # run a single test by name
```

`npm run sync-data` copies `../data/events.json` to `website/src/data/events.json`, and `dev` and `build` run it first. The copy is gitignored, so never edit it; edit `data/events.json` instead. `npm test` doesn't run the sync, so after you edit the data run `npm run sync-data` (or `dev` or `build`) before testing.

## Architecture

- The events JSON is imported at build time and bundled into the JS (`src/lib/events.ts`), so the app needs no backend or fetch. `dist/` is static files only.
- The router uses real paths (`src/lib/route.ts`): `/` is today, `/MM-DD/` a day, `/about/` the about page, `/search/?q=` a search, `/topics/` the list of topics and people, `/topics/<tag>/` a topic, `/people/<name>/` a person, `/year/` the list of years, `/year/1997/` a year, `/year/1990s/` a decade, and `/anniversaries/` and `/anniversaries/<year>/` the round anniversaries of this or another year. `App.tsx` intercepts clicks on these links and uses the History API. Old `#/MM-DD` links are redirected in `main.tsx`. Build links with the `*Href` helpers, and use `assetHref` for files under `public/`, because pages live in subfolders.
- After `vite build`, an SSR build of `src/entry-server.tsx` and `scripts/prerender.mjs` write one HTML page per day, topic, person, year, decade and anniversary year with its own title, preview tags and content, plus `calendar.ics`, `anniversaries.ics`, `sitemap.xml` and the RSS feeds (all from `src/lib/feeds.ts`) and the JSON files in `api/`. The browser renders again from scratch instead of hydrating, because "today" and "years ago" depend on the visitor's date. The front page and `/anniversaries/` are not prerendered for the same reason.
- An event's permalink is its day plus an anchor, the event id without the date: `/12-18/#perl-first-released` (`eventHref`). Changing an id breaks links to it. `App.tsx` scrolls to the card, because the browser can't while the page is still rendering. Only `DayView` gives cards an anchor.
- `src/lib/years.ts` groups events by year and finds anniversaries. "Big" ones are every 10th year plus the 25th and 75th. `ANNIVERSARY_YEARS` is a fixed range, so extend it before 2036. `anniversaries.ics` covers the build year and the next two.
- `src/lib/api.ts` writes `/api/MM-DD.json`, `/api/events.json` and `/api/events.schema.json` at build time. Each event gets a `page_url` and a `license`; the licence follows `data/README.md`, so change both together. `public/api/.htaccess` lets other sites fetch them (needs Apache's `mod_headers`).
- `src/lib/suggest.ts` builds the "Suggest a fix" link, a prefilled GitHub issue.
- `src/lib/topics.ts` groups events by the `tags` and `people` fields. A tag gets a page from 3 events and a person from 2. Names that need special capitals go in `TOPIC_NAMES`, and vague tags in `HIDDEN_TAGS`.
- `scripts/daily-post.mjs` posts the day's events to Mastodon and Bluesky with `buildPost` from `src/lib/feeds.ts`. It needs a build first and only posts with `--send`. `.github/workflows/daily-post.yml` runs it every day once the repository variable `DAILY_POST` is `on`.
- The RSS feed is static: the build writes `feeds/MM-DD.xml` for each day of the coming year, each with the seven days up to that date. `public/.htaccess` makes Apache answer `/feed.xml` with the file for today, so the feed moves on without a daily build, but the site must be rebuilt and deployed at least once a year. Servers that ignore `.htaccess` get `feed.xml` as of the build. `prerender.mjs` dates each file on its own day, so readers that ask "changed since?" see the new one; keep `rsync -t` in the deploy.
- The calendar has no year, so it always has 366 days including 29 February (`src/lib/dates.ts`). Day navigation wraps around the year end.
- `src/lib/events.ts` builds an index once:
  - `exact`: events keyed by `MM-DD`.
  - `monthOnly`: events with `date_precision: "month"`. Their day is a placeholder (the 1st), so they appear under "Also in <month>" and never on a specific day.
- Sort order on a day: round anniversaries first (every 5 years, relative to the current year), then `date_verified` events, then by `CATEGORY_ORDER`, then by year.
- A day with no events shows the nearest days that have some (`nearbyEvents`).
- Index functions accept an optional `EventIndex`, so tests build small fixture indexes with `buildIndex`.
- `App.tsx` holds the route and the category filter state. Left/right arrow keys step through days.

## Data rules

The `data` tests in `src/lib/events.test.ts` check these against the real data:
- Event `id`s are unique, in the form `MM-DD-title-slug`.
- `month`/`day` must be a valid day and, unless `date_precision` is `"month"`, must match the `MM-DD` of `event_date`.
- `year` must equal the year in `event_date`.
- Every id in an event's `related` list must exist. Related events show as "See also" links that open that event's day (for a month-only event, the 1st of its month, where it appears under "Also in <month>").
- Fewer than 10 of days 1–28 may have no events.

The category list appears in three places: the `category` enum in `data/events.schema.json`, the `Category` union in `src/types.ts`, and `CATEGORY_LABELS`/`CATEGORY_ORDER` in `src/lib/events.ts`. Change all three together.
