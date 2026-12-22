import MiniSearch from 'minisearch'
import type { CalendarEvent } from '../types'
import { ALL_EVENTS, CATEGORY_LABELS } from './events'

/** How much a hit in each field counts. A title hit outweighs a hit in the summary. */
export const FIELD_BOOST = {
  title: 6,
  people: 4,
  tags: 3,
  summary: 1,
  extra: 0.5,
} as const

type Doc = { id: string } & Record<keyof typeof FIELD_BOOST, string>

const fold = (term: string) => term.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function toDoc(e: CalendarEvent): Doc {
  return {
    id: e.id,
    title: e.title,
    people: e.people.join(' '),
    tags: e.tags.join(' '),
    summary: e.summary,
    extra: [e.year, CATEGORY_LABELS[e.category], e.date_note ?? '', e.source ?? '', ...(e.links ?? []).map((l) => l.title)].join(' '),
  }
}

export interface SearchIndex {
  mini: MiniSearch<Doc>
  byId: Map<string, CalendarEvent>
}

export function buildSearchIndex(events: CalendarEvent[]): SearchIndex {
  const mini = new MiniSearch<Doc>({
    fields: Object.keys(FIELD_BOOST),
    processTerm: fold,
    searchOptions: { boost: FIELD_BOOST, prefix: true, fuzzy: (term) => (term.length > 4 ? 0.2 : false) },
  })
  mini.addAll(events.map(toDoc))
  return { mini, byId: new Map(events.map((e) => [e.id, e])) }
}

let shared: SearchIndex | undefined

/** Events matching the query, best match first. Every word must match; if nothing does, any word may. */
export function searchEvents(query: string, index: SearchIndex = (shared ??= buildSearchIndex(ALL_EVENTS)), limit = 100): CalendarEvent[] {
  const q = query.trim()
  if (!q) return []
  let hits = index.mini.search(q, { combineWith: 'AND' })
  if (hits.length === 0) hits = index.mini.search(q, { combineWith: 'OR' })
  return hits.slice(0, limit).map((h) => index.byId.get(h.id)!).filter(Boolean)
}
