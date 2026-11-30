# Open Source Calendarium (website)

A static React + TypeScript site (Vite) that shows what happened in open source on any day of the year.
It reads `../data/events.json`, which is edited directly (see `../README.md`).

Needs Node 22.12 or newer (`nvm use` reads `.nvmrc`).

```
npm install
npm run dev        # copies the data, starts Vite
npm run build      # type-checks and writes dist/ (static files, host anywhere)
npm test           # data checks and date/route logic (Vitest)
```

- Hash routes: `#/MM-DD` shows a day, `#/about` the credits page. Left and right arrow keys step through days.
- Events dated only to a month (`date_precision: "month"`) appear under "Also in <month>", not on a day.
- A day with no event shows the nearest days that have some.
- Light and dark themes follow the system setting.

After editing `../data/events.json`, run `npm run build` (it copies the data in first).
