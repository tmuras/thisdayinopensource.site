import { useMemo, useState } from 'react'
import { MONTH_NAMES, today } from '../lib/dates'
import { searchEvents } from '../lib/search'
import { dayHref } from '../lib/route'
import EventCard from './EventCard'

export default function SearchView({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery)
  const results = useMemo(() => searchEvents(query), [query])
  const t = today()

  const onChange = (value: string) => {
    setQuery(value)
    // Keep the address shareable without adding a history entry per keystroke.
    const hash = value.trim() ? `#/search/${encodeURIComponent(value.trim())}` : '#/search'
    window.history.replaceState(null, '', hash)
  }

  return (
    <section aria-labelledby="search-title" className="search">
      <h1 id="search-title">Search</h1>
      <input
        type="search" className="search-input" value={query} autoFocus
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search titles, summaries, people and tags"
        aria-label="Search events"
      />
      <p className="muted" aria-live="polite">
        {query.trim() === '' ? 'Matches in a title count most, then people and tags, then the summary.'
          : results.length === 0 ? 'No events found.'
          : `${results.length} ${results.length === 1 ? 'event' : 'events'}, best match first`}
      </p>
      <div className="cards">
        {results.map((e) => (
          <div key={e.id}>
            <EventCard event={e} refYear={t.year} showDate />
            <p className="search-day">
              <a href={dayHref(e.month, e.day)}>
                {e.date_precision === 'month' ? `See ${MONTH_NAMES[e.month - 1]}` : `See ${e.day} ${MONTH_NAMES[e.month - 1]}`}
              </a>
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
