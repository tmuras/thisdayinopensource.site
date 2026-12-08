import raw from '../data/events.json'
import type { CalendarEvent, Category } from '../types'
import { dayDistance, dayKey, daysInMonth, ordinal } from './dates'

export const CATEGORY_LABELS: Record<Category, string> = {
  release: 'Release',
  founding: 'Founding',
  milestone: 'Milestone',
  conference: 'Conference',
  observance: 'Observance',
  birthday: 'Birthday',
  memorial: 'In memoriam',
}

export const CATEGORY_ORDER: Category[] = [
  'founding', 'release', 'milestone', 'birthday', 'memorial', 'conference', 'observance',
]

export const ALL_EVENTS = (raw as { events: CalendarEvent[] }).events

export interface EventIndex {
  exact: Map<string, CalendarEvent[]>
  monthOnly: Map<number, CalendarEvent[]>
}

export function buildIndex(events: CalendarEvent[]): EventIndex {
  const exact = new Map<string, CalendarEvent[]>()
  const monthOnly = new Map<number, CalendarEvent[]>()
  for (const e of events) {
    if (e.date_precision === 'month') {
      const list = monthOnly.get(e.month) ?? []
      list.push(e)
      monthOnly.set(e.month, list)
    } else {
      const key = dayKey(e.month, e.day)
      const list = exact.get(key) ?? []
      list.push(e)
      exact.set(key, list)
    }
  }
  for (const list of monthOnly.values()) list.sort((a, b) => a.year - b.year || a.title.localeCompare(b.title))
  return { exact, monthOnly }
}

const INDEX = buildIndex(ALL_EVENTS)

const BY_ID = new Map(ALL_EVENTS.map((e) => [e.id, e]))

export function eventById(id: string): CalendarEvent | undefined {
  return BY_ID.get(id)
}

/** A round anniversary (every 5 years) is worth highlighting. */
export function anniversaryYears(event: CalendarEvent, refYear: number): number | null {
  const n = refYear - event.year
  return n > 0 && n % 5 === 0 ? n : null
}

export function anniversaryLabel(n: number): string {
  return `${ordinal(n)} anniversary`
}

export function yearsAgoLabel(event: CalendarEvent, refYear: number): string {
  const n = refYear - event.year
  if (n === 0) return 'this year'
  if (n === 1) return '1 year ago'
  if (n < 0) return `in ${-n} years`
  return `${n} years ago`
}

/** Higher scores are shown first: round anniversaries, then checked dates, then older events. */
function score(e: CalendarEvent, refYear: number): number {
  let s = 0
  if (anniversaryYears(e, refYear) !== null) s += 100
  if (e.date_verified) s += 10
  s -= CATEGORY_ORDER.indexOf(e.category)
  return s
}

export function sortEvents(events: CalendarEvent[], refYear: number): CalendarEvent[] {
  return [...events].sort((a, b) => score(b, refYear) - score(a, refYear) || a.year - b.year || a.title.localeCompare(b.title))
}

export function eventsOn(month: number, day: number, refYear: number, index: EventIndex = INDEX): CalendarEvent[] {
  return sortEvents(index.exact.get(dayKey(month, day)) ?? [], refYear)
}

export function monthOnlyEvents(month: number, index: EventIndex = INDEX): CalendarEvent[] {
  return index.monthOnly.get(month) ?? []
}

export function countOn(month: number, day: number, index: EventIndex = INDEX): number {
  return index.exact.get(dayKey(month, day))?.length ?? 0
}

/** Events from the closest days that have any, for days with nothing recorded. */
export function nearbyEvents(
  month: number, day: number, refYear: number, limitDays = 3, index: EventIndex = INDEX,
): { month: number; day: number; events: CalendarEvent[] }[] {
  const days: { month: number; day: number }[] = []
  for (let m = 1; m <= 12; m++) {
    for (let d = 1; d <= daysInMonth(m); d++) {
      if ((index.exact.get(dayKey(m, d))?.length ?? 0) > 0 && !(m === month && d === day)) days.push({ month: m, day: d })
    }
  }
  days.sort((a, b) => dayDistance(a, { month, day }) - dayDistance(b, { month, day }) || a.month - b.month || a.day - b.day)
  return days.slice(0, limitDays).map((d) => ({ ...d, events: eventsOn(d.month, d.day, refYear, index).slice(0, 2) }))
}

export function randomDay(rand: () => number = Math.random, index: EventIndex = INDEX): { month: number; day: number } {
  const keys = [...index.exact.keys()]
  const key = keys[Math.floor(rand() * keys.length)] ?? '01-01'
  return { month: Number(key.slice(0, 2)), day: Number(key.slice(3, 5)) }
}

export function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
