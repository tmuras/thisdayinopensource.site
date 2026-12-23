import { useMemo, useState } from 'react'
import { searchEvents } from '../lib/search'
import { searchHref } from '../lib/route'
import EventList from './EventList'

export default function SearchView({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery)
  const results = useMemo(() => searchEvents(query), [query])

  const onChange = (value: string) => {
    setQuery(value)
    // Keep the address shareable without adding a history entry per keystroke.
    window.history.replaceState(null, '', searchHref(value.trim()))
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
      <EventList events={results} />
    </section>
  )
}
