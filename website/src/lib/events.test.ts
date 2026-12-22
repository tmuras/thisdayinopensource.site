import { describe, expect, it } from 'vitest'
import { ALL_EVENTS, anniversaryYears, buildIndex, eventsOn, monthOnlyEvents, nearbyEvents, yearsAgoLabel } from './events'
import { dayDistance, isValidDay, shiftDay } from './dates'
import { parseHash } from './route'
import { buildSearchIndex, searchEvents } from './search'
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
  it('parses days, about and falls back to today', () => {
    expect(parseHash('#/03-04', now)).toEqual({ page: 'day', month: 3, day: 4 })
    expect(parseHash('#/about', now).page).toBe('about')
    expect(parseHash('', now)).toEqual({ page: 'day', month: 10, day: 16 })
    expect(parseHash('#/13-40', now)).toEqual({ page: 'day', month: 10, day: 16 })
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

describe('search route', () => {
  it('parses the query', () => {
    expect(parseHash('#/search/free%20software')).toMatchObject({ page: 'search', query: 'free software' })
    expect(parseHash('#/search')).toMatchObject({ page: 'search', query: '' })
  })
})
