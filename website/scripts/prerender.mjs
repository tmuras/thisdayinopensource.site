// Runs after `vite build`: writes one HTML page per day, topic and person, plus the calendar, feed data and sitemap into dist/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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
writeFileSync(resolve(dist, 'feed-days.json'), JSON.stringify(app.buildFeedDays(now.getFullYear())))
writeFileSync(resolve(dist, 'sitemap.xml'), app.buildSitemap())
console.log(`wrote ${pages.length} pages, calendar.ics, feed-days.json and sitemap.xml`)
