import { MONTH_NAMES, today } from '../lib/dates'
import { dayHref } from '../lib/route'
import type { CalendarEvent } from '../types'
import EventCard from './EventCard'

/** Events from different days, each with its date and a link to its day. */
export default function EventList({ events }: { events: CalendarEvent[] }) {
  const { year } = today()
  return (
    <div className="cards">
      {events.map((e) => (
        <div key={e.id}>
          <EventCard event={e} refYear={year} showDate />
          <p className="search-day">
            <a href={dayHref(e.month, e.day)}>
              {e.date_precision === 'month' ? `See ${MONTH_NAMES[e.month - 1]}` : `See ${e.day} ${MONTH_NAMES[e.month - 1]}`}
            </a>
          </p>
        </div>
      ))}
    </div>
  )
}
