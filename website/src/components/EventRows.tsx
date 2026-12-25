import type { ReactNode } from 'react'
import { MONTH_NAMES } from '../lib/dates'
import { CATEGORY_LABELS } from '../lib/events'
import { eventHref } from '../lib/route'
import type { CalendarEvent } from '../types'

interface Props {
  events: CalendarEvent[]
  /** Shown after the title, such as an anniversary */
  note?: (event: CalendarEvent) => ReactNode
}

/** A compact list for pages with too many events for cards. */
export default function EventRows({ events, note }: Props) {
  return (
    <ul className="event-rows">
      {events.map((e) => (
        <li key={e.id}>
          <span className="row-date">
            {e.date_precision === 'month' ? `${MONTH_NAMES[e.month - 1]}, day unknown` : `${e.day} ${MONTH_NAMES[e.month - 1]}`}
          </span>
          <span>
            <a href={eventHref(e)}>{e.title}</a>
            <span className="muted"> · {CATEGORY_LABELS[e.category]}</span>
            {note?.(e)}
          </span>
        </li>
      ))}
    </ul>
  )
}
