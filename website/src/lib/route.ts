import { dayKey, isValidDay, today } from './dates'
import type { CalendarEvent, Route } from '../types'

/** Where the site is served from, with a trailing slash ("/" unless built with `--base`). */
export const BASE = import.meta.env.BASE_URL

/**
 * `/` is today, `/10-16/` a day, `/about/` the about page, `/search/?q=text` a search,
 * `/topics/` the list of topics, `/topics/linux/` a topic and `/people/linus-torvalds/` a person.
 * `/year/` is the list of years, `/year/1997/` a year, `/year/1990s/` a decade, `/anniversaries/` this year's round
 * anniversaries and `/anniversaries/2027/` another year's.
 * Returns null for any other path, such as a file under `public/`.
 */
export function parsePath(pathname: string, search = '', now: Date = new Date(), base: string = BASE): Route | null {
  if (!pathname.startsWith(base)) return null
  const t = today(now)
  const path = pathname.slice(base.length).replace(/\/$/, '')
  if (path === '' || path === 'index.html') return { page: 'day', month: t.month, day: t.day }
  if (path === 'about') return { page: 'about', month: t.month, day: t.day }
  if (path === 'search') {
    return { page: 'search', month: t.month, day: t.day, query: new URLSearchParams(search).get('q') ?? '' }
  }
  if (path === 'topics') return { page: 'topics', month: t.month, day: t.day }
  if (path === 'year') return { page: 'years', month: t.month, day: t.day }
  const y = /^year\/(\d{4})(s?)$/.exec(path)
  if (y && !(y[2] && Number(y[1]) % 10 !== 0)) return { page: y[2] ? 'decade' : 'year', month: t.month, day: t.day, year: Number(y[1]) }
  if (path === 'anniversaries') return { page: 'anniversaries', month: t.month, day: t.day, year: t.year }
  const a = /^anniversaries\/(\d{4})$/.exec(path)
  if (a) return { page: 'anniversaries', month: t.month, day: t.day, year: Number(a[1]) }
  const s = /^(topics|people)\/([a-z0-9-]+)$/.exec(path)
  if (s) return { page: s[1] === 'topics' ? 'topic' : 'person', month: t.month, day: t.day, slug: s[2] }
  const m = /^(\d{2})-(\d{2})$/.exec(path)
  if (m && isValidDay(Number(m[1]), Number(m[2]))) return { page: 'day', month: Number(m[1]), day: Number(m[2]) }
  return null
}

/** The new address for a link from when the site used `#/10-16`, or null if the hash is not one. */
export function legacyHashHref(hash: string): string | null {
  const path = /^#\/(.+)$/.exec(hash)?.[1]
  if (!path) return null
  if (path === 'about') return aboutHref()
  const s = /^search(?:\/(.*))?$/.exec(path)
  if (s) {
    let query = s[1] ?? ''
    try { query = decodeURIComponent(query) } catch { /* keep the raw text */ }
    return searchHref(query)
  }
  const m = /^(\d{1,2})-(\d{1,2})$/.exec(path)
  if (m && isValidDay(Number(m[1]), Number(m[2]))) return dayHref(Number(m[1]), Number(m[2]))
  return null
}

export function dayHref(month: number, day: number): string {
  return `${BASE}${dayKey(month, day)}/`
}

/** The id of an event's card on its day's page: the event id without its date. */
export function eventAnchor(event: CalendarEvent): string {
  return event.id.slice('MM-DD-'.length)
}

/** Absolute path of an event on the site, such as `/12-18/#perl-first-released`. Month-only events are under the 1st. */
export function eventPath(event: CalendarEvent): string {
  return `/${dayKey(event.month, event.day)}/#${eventAnchor(event)}`
}

export function eventHref(event: CalendarEvent): string {
  return BASE + eventPath(event).slice(1)
}

export function yearsHref(): string {
  return `${BASE}year/`
}

export function yearHref(year: number): string {
  return `${BASE}year/${year}/`
}

export function decadeHref(decade: number): string {
  return `${BASE}year/${decade}s/`
}

export function anniversariesHref(year?: number): string {
  return `${BASE}anniversaries/${year === undefined ? '' : `${year}/`}`
}

export function aboutHref(): string {
  return `${BASE}about/`
}

export function topicsHref(): string {
  return `${BASE}topics/`
}

export function topicHref(kind: 'topic' | 'person', slug: string): string {
  return `${BASE}${kind === 'topic' ? 'topics' : 'people'}/${slug}/`
}

export function searchHref(query = ''): string {
  return `${BASE}search/${query ? `?q=${encodeURIComponent(query)}` : ''}`
}

/** Address of a file under `public/`; full URLs are returned unchanged. */
export function assetHref(path: string): string {
  return /^https?:/.test(path) ? path : BASE + path
}
