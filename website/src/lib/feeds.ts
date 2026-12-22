// Text built once per release: page metadata, the calendar feed, the RSS data and the sitemap.
import type { CalendarEvent } from '../types'
import { MONTH_NAMES, dayKey, daysInMonth } from './dates'
import { eventsOn } from './events'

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

/** Data for `public/feed.php`, which picks the entries for the last few days. */
export function buildFeedDays(refYear: number): Record<string, { title: string; html: string }> {
  const out: Record<string, { title: string; html: string }> = {}
  for (const { month, day } of allDays()) {
    const events = eventsOn(month, day, refYear)
    if (events.length === 0) continue
    const more = events.length > 1 ? ` and ${events.length - 1} more` : ''
    out[dayKey(month, day)] = {
      title: `${dayName(month, day)}: ${events[0]!.title}${more}`,
      html: events
        .map((e) => `<h3>${e.year}: ${escapeHtml(e.title)}</h3><p>${escapeHtml(e.summary)}</p>`)
        .join(''),
    }
  }
  return out
}

export function buildSitemap(): string {
  const paths = ['/', '/about/', ...allDays().map(({ month, day }) => `/${dayKey(month, day)}/`)]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`),
    '</urlset>', '',
  ].join('\n')
}
