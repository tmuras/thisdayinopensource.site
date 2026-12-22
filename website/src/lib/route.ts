import { isValidDay, today } from './dates'
import type { Route } from '../types'

/** `#/10-16` is a day, `#/about` the about page, `#/search/text` a search; anything else is today. */
export function parseHash(hash: string, now: Date = new Date()): Route {
  const t = today(now)
  const fallback: Route = { page: 'day', month: t.month, day: t.day }
  const path = hash.replace(/^#\/?/, '')
  if (path === 'about') return { page: 'about', month: t.month, day: t.day }
  const s = /^search(?:\/(.*))?$/.exec(path)
  if (s) {
    let query = s[1] ?? ''
    try { query = decodeURIComponent(query) } catch { /* keep the raw text */ }
    return { page: 'search', month: t.month, day: t.day, query }
  }
  const m = /^(\d{1,2})-(\d{1,2})$/.exec(path)
  if (m) {
    const month = Number(m[1])
    const day = Number(m[2])
    if (isValidDay(month, day)) return { page: 'day', month, day }
  }
  return fallback
}

export function dayHref(month: number, day: number): string {
  return `#/${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}
