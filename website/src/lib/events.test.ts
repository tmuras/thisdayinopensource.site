import { describe, expect, it } from 'vitest'
import { ALL_EVENTS, anniversaryYears, buildIndex, eventsOn, monthOnlyEvents, nearbyEvents, yearsAgoLabel } from './events'
import { dayDistance, isValidDay, shiftDay } from './dates'
import { buildDailyFeeds, buildIcs, buildPost, buildRss, dayMeta, foldIcs, headTags } from './feeds'
import { legacyHashHref, parsePath } from './route'
import { buildSearchIndex, searchEvents } from './search'
import { TOPICS, buildTopics, findTopic, slugify, topicsOf } from './topics'
import type { CalendarEvent } from '../types'

const ev = (over: Partial<CalendarEvent>): CalendarEvent => ({
  id: 'x', month: 3, day: 5, title: 't', summary: 's', event_date: '2000-03-05', year: 2000,
  url: null, category: 'release', tags: [], people: [], ...over,
})

describe('data', () => {
  it('has unique ids and valid month/days that match event_date', () => {
    expect(new Set(ALL_EVENTS.map((e) => e.id)).size).toBe(ALL_EVENTS.length)
    for (const e of ALL_EVENTS) {
      expect(isValidDay(e.month, e.day)).toBe(true)
      if (e.date_precision !== 'month') {
        expect(e.event_date.slice(5)).toBe(`${String(e.month).padStart(2, '0')}-${String(e.day).padStart(2, '0')}`)
      }
      expect(Number(e.event_date.slice(0, 4))).toBe(e.year)
    }
  })

  it('only relates to events that exist', () => {
    const ids = new Set(ALL_EVENTS.map((e) => e.id))
    for (const e of ALL_EVENTS) for (const id of e.related ?? []) expect(ids.has(id), `${e.id} -> ${id}`).toBe(true)
  })

  it('has something on most days', () => {
    let empty = 0
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) if (eventsOn(m, d, 2026).length === 0) empty++
    expect(empty).toBeLessThan(10)
  })
})

describe('images', () => {
  it('exist under public/ and have alt text, a credit and a licence', () => {
    const files = new Set(Object.keys(import.meta.glob('../../public/images/**/*')).map((f) => f.replace('../../public/', '')))
    for (const { id, image } of ALL_EVENTS) {
      if (!image) continue
      expect(files.has(image.src), `${id}: ${image.src}`).toBe(true)
      for (const field of [image.alt, image.credit, image.source_url, image.license_url]) expect(field, id).toBeTruthy()
    }
  })
})

describe('index', () => {
  it('keeps month-only events off the day and in the month list', () => {
    const idx = buildIndex([ev({ id: 'a' }), ev({ id: 'b', day: 1, date_precision: 'month' })])
    expect(eventsOn(3, 1, 2026, idx)).toHaveLength(0)
    expect(monthOnlyEvents(3, idx).map((e) => e.id)).toEqual(['b'])
    expect(eventsOn(3, 5, 2026, idx).map((e) => e.id)).toEqual(['a'])
  })

  it('puts round anniversaries first', () => {
    const idx = buildIndex([ev({ id: 'old', year: 1992 }), ev({ id: 'round', year: 2001 })])
    expect(eventsOn(3, 5, 2026, idx).map((e) => e.id)).toEqual(['round', 'old'])
    expect(anniversaryYears(ev({ year: 2001 }), 2026)).toBe(25)
    expect(anniversaryYears(ev({ year: 2000 }), 2026)).toBeNull()
  })

  it('finds the nearest days with events', () => {
    const idx = buildIndex([ev({ id: 'a', month: 3, day: 10 }), ev({ id: 'b', month: 3, day: 2 }), ev({ id: 'c', month: 9, day: 9 })])
    const near = nearbyEvents(3, 5, 2026, 2, idx)
    expect(near.map((n) => `${n.month}-${n.day}`)).toEqual(['3-2', '3-10'])
  })
})

describe('dates', () => {
  it('wraps around the year and includes 29 February', () => {
    expect(shiftDay(12, 31, 1)).toEqual({ month: 1, day: 1 })
    expect(shiftDay(1, 1, -1)).toEqual({ month: 12, day: 31 })
    expect(shiftDay(2, 28, 1)).toEqual({ month: 2, day: 29 })
    expect(dayDistance({ month: 12, day: 30 }, { month: 1, day: 2 })).toBe(3)
    expect(isValidDay(2, 30)).toBe(false)
  })

  it('labels years ago', () => {
    expect(yearsAgoLabel(ev({ year: 2025 }), 2026)).toBe('1 year ago')
    expect(yearsAgoLabel(ev({ year: 1991 }), 2026)).toBe('35 years ago')
  })
})

describe('route', () => {
  const now = new Date(2026, 9, 16)
  it('parses pages and rejects other paths', () => {
    expect(parsePath('/03-04/', '', now)).toEqual({ page: 'day', month: 3, day: 4 })
    expect(parsePath('/03-04', '', now)).toEqual({ page: 'day', month: 3, day: 4 })
    expect(parsePath('/about/', '', now)?.page).toBe('about')
    expect(parsePath('/', '', now)).toEqual({ page: 'day', month: 10, day: 16 })
    expect(parsePath('/search/', '?q=free%20software', now)).toMatchObject({ page: 'search', query: 'free software' })
    expect(parsePath('/13-40/', '', now)).toBeNull()
    expect(parsePath('/calendar.ics', '', now)).toBeNull()
    expect(parsePath('/topics/', '', now)?.page).toBe('topics')
    expect(parsePath('/topics/open-data/', '', now)).toMatchObject({ page: 'topic', slug: 'open-data' })
    expect(parsePath('/people/linus-torvalds/', '', now)).toMatchObject({ page: 'person', slug: 'linus-torvalds' })
    expect(parsePath('/people/', '', now)).toBeNull()
  })
  it('works from a sub-path', () => {
    expect(parsePath('/sub/03-04/', '', now, '/sub/')).toEqual({ page: 'day', month: 3, day: 4 })
    expect(parsePath('/other/', '', now, '/sub/')).toBeNull()
  })
  it('maps old hash links', () => {
    expect(legacyHashHref('#/9-03')).toBe('/09-03/')
    expect(legacyHashHref('#/about')).toBe('/about/')
    expect(legacyHashHref('#/search/free%20software')).toBe('/search/?q=free%20software')
    expect(legacyHashHref('#main')).toBeNull()
    expect(legacyHashHref('')).toBeNull()
  })
})

describe('feeds', () => {
  it('writes one yearly calendar entry per day, escaped and folded', () => {
    const ics = buildIcs(new Date('2026-12-22T10:00:00Z'), (m, d) =>
      m === 2 && d === 29 ? [ev({ title: 'One, two; three', year: 2004 }), ev({ title: 'Ünï'.repeat(40), year: 1999 })] : [])
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1)
    expect(ics).toContain('DTSTART;VALUE=DATE:20240229\r\nRRULE:FREQ=YEARLY')
    expect(ics).toContain('SUMMARY:2004: One\\, two\\; three (+1 more)')
    expect(ics).toContain('DTSTAMP:20261222T100000Z')
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })
  it('folds without losing text', () => {
    const line = 'é😀x'.repeat(50)
    expect(foldIcs(line).replaceAll('\r\n ', '')).toBe(line)
  })
  it('lists the last seven days that have events, newest first, across the year end', () => {
    const xml = buildRss(new Date('2027-01-02T00:00:00Z'), (m, d) =>
      (m === 1 && d === 2) || (m === 12 && (d === 27 || d === 26)) ? [ev({ title: 'A & <b>' }), ev({})] : [])
    expect(xml.match(/<guid[^>]*>[^<]*/g)).toEqual([
      '<guid isPermaLink="false">https://thisdayinopensource.site/01-02/2027',
      '<guid isPermaLink="false">https://thisdayinopensource.site/12-27/2026',
    ])
    expect(xml).toContain('<title>2 January: A &amp; &lt;b&gt; and 1 more</title>')
    expect(xml).toContain('<pubDate>Sat, 02 Jan 2027 00:00:00 GMT</pubDate>')
    expect(xml).toContain('&lt;h3&gt;2000: A &amp;amp; &amp;lt;b&amp;gt;&lt;/h3&gt;')
  })
  it('writes a feed for every day of the coming year, starting yesterday', () => {
    const feeds = buildDailyFeeds(new Date('2026-12-23T09:00:00Z'))
    expect(feeds).toHaveLength(365)
    expect([feeds[0]!.key, feeds[1]!.key, feeds.at(-1)!.key]).toEqual(['12-22', '12-23', '12-21'])
    expect(feeds[1]!.xml).toContain('/12-23/2026</guid>')
    const leap = buildDailyFeeds(new Date('2027-12-23T09:00:00Z'))
    expect(new Set(leap.map((f) => f.key)).size).toBe(366)
  })
  it('escapes page metadata and uses the event picture', () => {
    const image = { src: 'images/a.jpg', alt: '', credit: '', source_url: '', license_url: '' }
    const head = headTags(dayMeta(3, 5, [ev({ title: 'A "quoted" <b>', image })]))
    expect(head).toContain('2000: A &quot;quoted&quot; &lt;b&gt;.')
    expect(head).toContain('content="https://thisdayinopensource.site/images/a.jpg"')
    expect(head).toContain('href="https://thisdayinopensource.site/03-05/"')
  })
})

describe('topics', () => {
  it('groups events by tag and person, oldest first, and skips small groups', () => {
    const events = [2003, 2001, 2002].map((year) =>
      ev({ id: `e${year}`, year, event_date: `${year}-01-01`, tags: ['gnu', 'memorial', ...(year > 2001 ? ['rare'] : [])], people: year > 2001 ? ['Dave Täht'] : [] }))
    const index = buildTopics(events)
    expect(index.topics.map((t) => t.name)).toEqual(['GNU'])
    expect(findTopic('topic', 'gnu', index)?.events.map((e) => e.year)).toEqual([2001, 2002, 2003])
    expect(topicsOf(events[0]!, index).map((t) => t.slug)).toEqual(['dave-taht', 'gnu'])
  })
  it('has unique, valid addresses in the real data', () => {
    const all = [...TOPICS.topics, ...TOPICS.people]
    expect(TOPICS.bySlug.size).toBe(all.length)
    for (const t of all) expect(t.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    // Two spellings of one name would merge into one page under the first spelling.
    const names = new Map<string, string>()
    for (const p of ALL_EVENTS.flatMap((e) => e.people)) expect(names.set(slugify(p), names.get(slugify(p)) ?? p).get(slugify(p))).toBe(p)
  })
})

describe('daily post', () => {
  const length = (s: string) => [...new Intl.Segmenter('en').segment(s)].length
  it('lists events oldest first and says how many were left out', () => {
    const many = [1999, 1998, 1997, 1996].map((year) => ev({ year, title: 'x'.repeat(60) }))
    const post = buildPost(3, 5, 2026, 300, many)!
    expect(length(post.text)).toBeLessThanOrEqual(300)
    expect(post.text).toMatch(/1998: x+\n• 1999: x+\n…and 2 more\n\nhttps:\/\/thisdayinopensource\.site\/03-05\/\n#OpenSource$/)
  })
  it('fits the limit on every day of the year', () => {
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 31; d++) {
      const post = isValidDay(m, d) ? buildPost(m, d, 2026) : null
      if (post) expect(length(post.text)).toBeLessThanOrEqual(300)
    }
  })
})

describe('search', () => {
  const idx = buildSearchIndex([
    ev({ id: 'body', title: 'Something else', summary: 'The Linux kernel gets a mention here.' }),
    ev({ id: 'title', title: 'Linux is born', summary: 'A hobby project.' }),
    ev({ id: 'tag', title: 'Other', summary: 'Other.', tags: ['linux'] }),
    ev({ id: 'person', title: 'Café opens', summary: 'x', people: ['Grace Hopper'] }),
  ])
  const ids = (q: string) => searchEvents(q, idx).map((e) => e.id)

  it('ranks a title hit above a tag hit above a summary hit', () => {
    expect(ids('linux')).toEqual(['title', 'tag', 'body'])
  })
  it('matches prefixes, typos and accents', () => {
    expect(ids('linu')).toContain('title')
    expect(ids('kernal')).toContain('body')
    expect(ids('cafe')).toEqual(['person'])
  })
  it('searches people, requires every word, and returns nothing for an empty query', () => {
    expect(ids('hopper')).toEqual(['person'])
    expect(ids('linux hobby')).toEqual(['title'])
    expect(ids('  ')).toEqual([])
  })
  it('finds real events', () => {
    expect(searchEvents('quake').map((e) => e.id)).toContain('12-21-quake-source-code-released')
  })
})
