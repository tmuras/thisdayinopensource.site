# This Day in Open Source

A calendar of open source history: releases, project foundings, milestones, conferences and people, day by day.

**Visit the site: https://thisdayinopensource.site**

## Contributing

Contributions are welcome as pull requests. Events live in [`data/events.json`](data/events.json), and each field is described in [`data/events.schema.json`](data/events.schema.json). Please include a source for the date. To report a mistake without a pull request, use the "Suggest a fix" link on the event's card.

## Using the data

The site publishes the events as static JSON files:

- `https://thisdayinopensource.site/api/MM-DD.json`: one day, such as [`12-25.json`](https://thisdayinopensource.site/api/12-25.json)
- [`https://thisdayinopensource.site/api/events.json`](https://thisdayinopensource.site/api/events.json): everything, including events whose exact day is unknown
- [`https://thisdayinopensource.site/api/events.schema.json`](https://thisdayinopensource.site/api/events.schema.json): the fields

Each event names the licence of its text in `license`. Pictures have their own, in `image`.

## Licence

- Code: [MIT](LICENSE).
- Event data: [CC0 1.0](data/LICENSE), with [exceptions for imported material](data/README.md). Many imported summaries repeat Wikipedia text and are also CC BY-SA.
- Pictures in `website/public/images/events/`: each keeps its own licence, given in the event's `image` field. Logos may be trademarks.
- The LibreQuake screenshot: [BSD 3-Clause](website/public/images/librequake-license.txt).

By contributing, you agree to license your code under MIT and your event data under CC0.

## Running locally

With Node 22.12 or newer:

```
cd website
npm install
npm run dev
```

## Daily post

`.github/workflows/daily-post.yml` can post each day's events to Mastodon and Bluesky at 08:17 UTC. It is off until you set it up under Settings → Secrets and variables → Actions:

| Kind | Name | Value |
|---|---|---|
| Variable | `MASTODON_URL` | Your server, such as `https://mastodon.social` |
| Secret | `MASTODON_TOKEN` | Access token with `read:accounts`, `read:statuses` and `write:statuses` |
| Variable | `BLUESKY_HANDLE` | Your handle, such as `name.bsky.social` |
| Secret | `BLUESKY_APP_PASSWORD` | An app password, not your main password |
| Variable | `DAILY_POST` | `on` starts the schedule |

You can use one network or both. To see the text without posting, run the workflow by hand from the Actions tab, or run `npm run build && node scripts/daily-post.mjs` in `website/`. GitHub pauses schedules in public repositories after 60 days without activity.
