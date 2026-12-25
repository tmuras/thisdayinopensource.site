import { yearMeta } from '../lib/feeds'
import { decadeHref, yearHref, yearsHref } from '../lib/route'
import { BY_YEAR, YEARS, decadeOf, neighbours } from '../lib/years'
import EventList from './EventList'
import PrevNext from './PrevNext'
import ShareButton from './ShareButton'

export default function YearView({ year }: { year: number }) {
  const events = BY_YEAR.get(year) ?? []
  const decade = decadeOf(year)
  const meta = yearMeta(year, events)
  return (
    <section aria-labelledby="year-title" className="topic">
      <PrevNext {...neighbours(YEARS, year)} href={yearHref} label={String} />
      <h1 id="year-title">{year}</h1>
      <p className="muted">
        {events.length === 0 ? 'Nothing recorded for this year yet' : `${events.length} ${events.length === 1 ? 'event' : 'events'}, in date order`}
      </p>
      {events.length > 0 && <ShareButton key={meta.path} path={meta.path} title={meta.title} />}
      <EventList events={events} />
      <p><a href={decadeHref(decade)}>All of the {decade}s</a> · <a href={yearsHref()}>All years</a></p>
    </section>
  )
}
