// Groups events by the year they happened, and by round anniversary in a given year.
import type { CalendarEvent } from '../types'
import { ALL_EVENTS, anniversaryYears } from './events'

/** Every year that has events, oldest first, with its events in date order. */
export function groupByYear(events: CalendarEvent[]): Map<number, CalendarEvent[]> {
  const byYear = new Map<number, CalendarEvent[]>()
  for (const e of [...events].sort((a, b) => a.event_date.localeCompare(b.event_date) || a.title.localeCompare(b.title))) {
    const list = byYear.get(e.year) ?? []
    list.push(e)
    byYear.set(e.year, list)
  }
  return byYear
}

export const BY_YEAR = groupByYear(ALL_EVENTS)

/** Years with events, oldest first. */
export const YEARS = [...BY_YEAR.keys()]

export const decadeOf = (year: number) => Math.floor(year / 10) * 10

/** First years of the decades with events, oldest first. */
export const DECADES = [...new Set(YEARS.map(decadeOf))]

/** The closest entries before and after `value` in a sorted list. */
export function neighbours(list: number[], value: number): { prev?: number; next?: number } {
  return { prev: list.findLast((n) => n < value), next: list.find((n) => n > value) }
}

/**
 * Years with their own anniversaries page. The range is fixed so that these addresses keep working
 * whenever the site is built.
 */
export const ANNIVERSARY_YEARS = Array.from({ length: 11 }, (_, i) => 2026 + i)

/** Every tenth and twenty-fifth year counts as big; the other round ones are the 5th, 15th, 35th and so on. */
export function isBigAnniversary(n: number): boolean {
  return n > 0 && (n % 10 === 0 || n % 25 === 0)
}

export interface Anniversaries {
  big: CalendarEvent[]
  other: CalendarEvent[]
}

/** Events with a round anniversary in `year`, in calendar order; those without a day close their month. */
export function anniversariesIn(year: number, events: CalendarEvent[] = ALL_EVENTS): Anniversaries {
  const place = (e: CalendarEvent) => e.month * 100 + (e.date_precision === 'month' ? 99 : e.day)
  const round = events
    .filter((e) => anniversaryYears(e, year) !== null)
    .sort((a, b) => place(a) - place(b) || a.year - b.year || a.title.localeCompare(b.title))
  return {
    big: round.filter((e) => isBigAnniversary(year - e.year)),
    other: round.filter((e) => !isBigAnniversary(year - e.year)),
  }
}
