// Runs after `vite build`: writes one HTML page per day, topic, person and year, plus the calendars, RSS feeds, JSON files and sitemap into dist/.
import { mkdirSync, readFileSync, utimesSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const app = await import(pathToFileURL(resolve(root, 'node_modules/.cache/ssr/entry-server.js')).href)
const template = readFileSync(resolve(dist, 'index.html'), 'utf8')
const now = new Date()

function fill(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html has no match for ${pattern}`)
  return html.replace(pattern, () => value)
}

const pages = app.buildPages(now.getFullYear())
for (const { meta, html } of pages) {
  let page = fill(template, /<title>.*?<\/title>/, `<title>${app.escapeHtml(meta.title)}</title>`)
  page = fill(page, /<meta name="description"[^>]*>/, `<meta name="description" content="${app.escapeHtml(meta.description)}" />`)
  page = fill(page, /<!--app-head-->/, app.headTags(meta))
  page = fill(page, /<!--app-html-->/, html)
  const dir = resolve(dist, `.${meta.path}`)
  mkdirSync(dir, { recursive: true })
  writeFileSync(resolve(dir, 'index.html'), page)
}
writeFileSync(resolve(dist, 'calendar.ics'), app.buildIcs(now))
writeFileSync(resolve(dist, 'anniversaries.ics'), app.buildAnniversariesIcs(now))

mkdirSync(resolve(dist, 'api'), { recursive: true })
const api = app.buildApi(now.getFullYear())
for (const { name, data } of api) writeFileSync(resolve(dist, 'api', name), JSON.stringify(data))
const schema = JSON.parse(readFileSync(resolve(root, '../data/events.schema.json'), 'utf8'))
writeFileSync(resolve(dist, 'api/events.schema.json'), JSON.stringify(app.apiSchema(schema), null, 2))

// public/.htaccess answers /feed.xml with the file for today. Each file is dated on its own day, because feed readers
// ask "changed since?" and a shared build date would hide the new day. The build's minutes and seconds
// are added so that rsync notices an edit that keeps the size.
const feeds = app.buildDailyFeeds(now)
mkdirSync(resolve(dist, 'feeds'), { recursive: true })
for (const { key, date, xml } of feeds) {
  const file = resolve(dist, 'feeds', `${key}.xml`)
  writeFileSync(file, xml)
  const mtime = new Date(date.getTime() + (now.getTime() % 3_600_000))
  utimesSync(file, mtime, mtime)
}
// For servers that ignore .htaccess: the feed as of the build.
writeFileSync(resolve(dist, 'feed.xml'), feeds[1].xml)

writeFileSync(resolve(dist, 'sitemap.xml'), app.buildSitemap())
console.log(`wrote ${pages.length} pages, ${feeds.length} daily feeds, ${api.length} JSON files, two calendars and sitemap.xml`)
