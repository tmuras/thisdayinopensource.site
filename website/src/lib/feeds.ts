// Text built once per release: page metadata, the calendar feed, the RSS feeds and the sitemap.
import type { CalendarEvent } from '../types'
import { MONTH_NAMES, dayKey, daysInMonth } from './dates'
import { eventsOn } from './events'
import { TOPICS, type Topic } from './topics'

export const SITE_URL = 'https://thisdayinopensource.site'
export const SITE_NAME = 'Open Source Calendarium'
export const SITE_DESCRIPTION =
  'A daily calendar paying tribute to open source: the people, projects, organisations and moments that built it.'

export interface PageMeta {
  title: string
  description: string
  /** Absolute path on the site, such as `/12-21/` */
  path: string
  image?: string
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function truncate(s: string, max: number): string {
  if (s.length <= max) return s
  return `${s.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}

export function dayName(month: number, day: number): string {
  return `${day} ${MONTH_NAMES[month - 1]}`
}

export function allDays(): { month: number; day: number }[] {
  return MONTH_NAMES.flatMap((_, i) => Array.from({ length: daysInMonth(i + 1) }, (_, d) => ({ month: i + 1, day: d + 1 })))
}

export function dayMeta(month: number, day: number, events: CalendarEvent[]): PageMeta {
  const name = dayName(month, day)
  return {
    title: `${name} in open source history · ${SITE_NAME}`,
    description: events.length
      ? truncate(events.map((e) => `${e.year}: ${e.title}`).join('. ') + '.', 200)
      : `Open source history around ${name}: nearby releases, foundings, birthdays and milestones.`,
    path: `/${dayKey(month, day)}/`,
    image: events.find((e) => e.image)?.image?.src,
  }
}

export function topicMeta({ kind, slug, name, events }: Topic): PageMeta {
  return {
    title: `${name} in open source history · ${SITE_NAME}`,
    description: truncate(`${events.length} events: ${events.map((e) => `${e.title} (${e.year})`).join(', ')}.`, 200),
    path: `/${kind === 'topic' ? 'topics' : 'people'}/${slug}/`,
    image: events.find((e) => e.image)?.image?.src,
  }
}

/**
 * Text for the daily post: as many events as fit, then the link and a hashtag.
 * The limit counts characters as people see them, which is how Bluesky counts.
 */
export function buildPost(
  month: number, day: number, refYear: number, limit = 300, events = eventsOn(month, day, refYear),
): { text: string; url: string; title: string } | null {
  if (events.length === 0) return null
  const url = `${SITE_URL}/${dayKey(month, day)}/`
  const title = `${dayName(month, day)} in open source history`
  const segmenter = new Intl.Segmenter('en')
  const length = (s: string) => [...segmenter.segment(s)].length
  const compose = (n: number) => {
    // The best events are picked first, then shown oldest first.
    const lines = events.slice(0, n).sort((a, b) => a.year - b.year).map((e) => `• ${e.year}: ${e.title}`)
    const rest = events.length - n
    if (rest > 0) lines.push(`…and ${rest} more`)
    return `${title}:\n\n${lines.join('\n')}\n\n${url}\n#OpenSource`
  }
  let n = events.length
  while (n > 1 && length(compose(n)) > limit) n--
  const text = compose(n)
  return { text: length(text) <= limit ? text : `${title}\n\n${url}\n#OpenSource`, url, title }
}

export function headTags(meta: PageMeta): string {
  const url = SITE_URL + meta.path
  const image = `${SITE_URL}/${meta.image ?? 'og.png'}`
  const og = (property: string, content: string) => `<meta property="${property}" content="${escapeHtml(content)}" />`
  return [
    `<link rel="canonical" href="${url}" />`,
    og('og:type', 'website'),
    og('og:site_name', SITE_NAME),
    og('og:title', meta.title),
    og('og:description', meta.description),
    og('og:url', url),
    og('og:image', image),
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n    ')
}

const icsText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** RFC 5545 lines are at most 75 bytes; longer ones continue on a line that starts with a space. */
export function foldIcs(line: string): string {
  const encoder = new TextEncoder()
  let out = ''
  let bytes = 0
  for (const ch of line) {
    const n = encoder.encode(ch).length
    if (bytes + n > 75) {
      out += '\r\n '
      bytes = 1
    }
    out += ch
    bytes += n
  }
  return out
}

/** One all-day entry for each day that has events, repeating every year. */
export function buildIcs(now: Date, getEvents = (m: number, d: number) => eventsOn(m, d, now.getUTCFullYear())): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//thisdayinopensource.site//${SITE_NAME}//EN`, 'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH', 'X-WR-CALNAME:This day in open source', 'REFRESH-INTERVAL;VALUE=DURATION:P7D', 'X-PUBLISHED-TTL:P7D',
  ]
  for (const { month, day } of allDays()) {
    const events = getEvents(month, day)
    const first = events[0]
    if (!first) continue
    const key = dayKey(month, day)
    const url = `${SITE_URL}/${key}/`
    const more = events.length > 1 ? ` (+${events.length - 1} more)` : ''
    const list = [...events].sort((a, b) => a.year - b.year).map((e) => `${e.year}: ${e.title}`)
    lines.push(
      'BEGIN:VEVENT', `UID:${key}@thisdayinopensource.site`, `DTSTAMP:${stamp}`,
      // 2024 is a leap year, so 29 February is a valid start.
      `DTSTART;VALUE=DATE:2024${key.replace('-', '')}`, 'RRULE:FREQ=YEARLY', 'TRANSP:TRANSPARENT',
      `SUMMARY:${icsText(`${first.year}: ${first.title}${more}`)}`,
      `DESCRIPTION:${icsText([...list, '', url].join('\n'))}`, `URL:${url}`, 'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(foldIcs).join('\r\n') + '\r\n'
}

const RSS_DAYS = 7
const DAY_MS = 24 * 60 * 60 * 1000

/** The RSS feed as it should read on `date` (midnight UTC): one entry for each of the last seven days with events. */
export function buildRss(date: Date, getEvents = eventsOn): string {
  const items: string[] = []
  for (let i = 0; i < RSS_DAYS; i++) {
    const d = new Date(date.getTime() - i * DAY_MS)
    const [year, month, day] = [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]
    const events = getEvents(month, day, year)
    const first = events[0]
    if (!first) continue
    const url = `${SITE_URL}/${dayKey(month, day)}/`
    const more = events.length > 1 ? ` and ${events.length - 1} more` : ''
    const html = events.map((e) => `<h3>${e.year}: ${escapeHtml(e.title)}</h3><p>${escapeHtml(e.summary)}</p>`).join('')
    items.push(
      `<item><title>${escapeHtml(`${dayName(month, day)}: ${first.title}${more}`)}</title><link>${url}</link>` +
        // The year keeps the entry new when the day comes round again.
        `<guid isPermaLink="false">${url}${year}</guid><pubDate>${d.toUTCString()}</pubDate>` +
        `<description>${escapeHtml(html)}</description></item>`,
    )
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
    `<title>This day in open source</title><link>${SITE_URL}/</link>`,
    '<description>Open source history for each day.</description><language>en</language>',
    `<atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>`,
    ...items,
    '</channel></rss>', '',
  ].join('\n')
}

/**
 * The feed for each day of the coming year. `public/.htaccess` serves the one for today, so the feed moves on
 * without a rebuild. It starts a day early because the server's clock may be behind UTC.
 */
export function buildDailyFeeds(now: Date): { key: string; date: Date; xml: string }[] {
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - DAY_MS
  const end = new Date(start)
  end.setUTCFullYear(end.getUTCFullYear() + 1)
  const out = []
  for (let t = start; t < end.getTime(); t += DAY_MS) {
    const date = new Date(t)
    out.push({ key: dayKey(date.getUTCMonth() + 1, date.getUTCDate()), date, xml: buildRss(date) })
  }
  return out
}

export function buildSitemap(): string {
  const topics = [...TOPICS.topics, ...TOPICS.people].map((t) => topicMeta(t).path)
  const paths = ['/', '/about/', '/topics/', ...topics, ...allDays().map(({ month, day }) => `/${dayKey(month, day)}/`)]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`),
    '</urlset>', '',
  ].join('\n')
}
