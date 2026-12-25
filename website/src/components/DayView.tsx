import { MONTH_NAMES, today } from '../lib/dates'
import { CATEGORY_LABELS, CATEGORY_ORDER, eventsOn, monthOnlyEvents, nearbyEvents } from '../lib/events'
import { dayMeta } from '../lib/feeds'
import { dayHref, eventAnchor, eventHref } from '../lib/route'
import { suggestHref } from '../lib/suggest'
import type { Category } from '../types'
import DayNav from './DayNav'
import EventCard from './EventCard'
import MonthGrid from './MonthGrid'
import ShareButton from './ShareButton'

interface Props {
  /** Anchor of the event that the address points at, if any */
  target: string
  month: number
  day: number
  hidden: Set<Category>
  onToggle: (category: Category) => void
  onClear: () => void
  onGo: (month: number, day: number) => void
}

export default function DayView({ target, month, day, hidden, onToggle, onClear, onGo }: Props) {
  const t = today()
  // Prerendered pages are read on any date, so they never say "Today".
  const isToday = !import.meta.env.SSR && t.month === month && t.day === day
  const all = eventsOn(month, day, t.year)
  const visible = all.filter((e) => !hidden.has(e.category))
  const present = CATEGORY_ORDER.filter((c) => all.some((e) => e.category === c))
  const nearby = all.length === 0 ? nearbyEvents(month, day, t.year) : []
  const monthly = monthOnlyEvents(month)
  const meta = dayMeta(month, day, all)

  return (
    <div className="day-layout">
      <section aria-labelledby="day-title">
        <DayNav month={month} day={day} onGo={onGo} />
        <div className="day-head">
          <h1 id="day-title">
            {day} {MONTH_NAMES[month - 1]}
          </h1>
          <p className="muted" aria-live="polite">
            {isToday && <span className="today-tag">Today</span>}
            {all.length === 0 ? 'Nothing recorded for this day yet' : `${all.length} ${all.length === 1 ? 'event' : 'events'} on this day`}
          </p>
          <ShareButton key={meta.path} path={meta.path} title={meta.title} />
        </div>

        {present.length > 1 && (
          <div className="filters" role="group" aria-label="Filter by type">
            {present.map((c) => {
              const n = all.filter((e) => e.category === c).length
              const on = !hidden.has(c)
              return (
                <button key={c} type="button" className={`filter cat-${c}`} aria-pressed={on} onClick={() => onToggle(c)}>
                  {CATEGORY_LABELS[c]} <span className="count">{n}</span>
                </button>
              )
            })}
            {hidden.size > 0 && (
              <button type="button" className="ghost small" onClick={onClear}>Show all</button>
            )}
          </div>
        )}

        <div className="cards">
          {visible.map((e) => (
            <EventCard key={e.id} event={e} refYear={t.year} anchor highlight={eventAnchor(e) === target} />
          ))}
        </div>
        {all.length > 0 && visible.length === 0 && (
          <p className="notice">Everything on this day is filtered out. <button type="button" className="link" onClick={onClear}>Show all</button></p>
        )}

        {nearby.length > 0 && (
          <div className="nearby">
            <h2>Nearby days</h2>
            <p className="muted">No event is recorded for this exact day, but these days close to it have some.</p>
            {nearby.map((n) => (
              <div key={`${n.month}-${n.day}`} className="nearby-day">
                <h3><a href={dayHref(n.month, n.day)}>{n.day} {MONTH_NAMES[n.month - 1]}</a></h3>
                <div className="cards">
                  {n.events.map((e) => (
                    <EventCard key={e.id} event={e} refYear={t.year} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {monthly.length > 0 && (
          // The key opens the list when a link points at one of its events, and lets the visitor close it again.
          <details key={target} className="monthly" open={monthly.some((e) => eventAnchor(e) === target)}>
            <summary>
              Also in {MONTH_NAMES[month - 1]}, day unknown <span className="count">{monthly.length}</span>
            </summary>
            <p className="muted">These happened in {MONTH_NAMES[month - 1]} or have only a year on record, so they are not tied to a day.</p>
            <ul>
              {monthly.map((e) => (
                <li key={e.id} id={eventAnchor(e)} className={eventAnchor(e) === target ? 'target' : undefined}>
                  <span className="year-num small">{e.year}</span> <strong><a className="permalink" href={eventHref(e)}>{e.title}</a></strong>
                  <span className="muted"> · {CATEGORY_LABELS[e.category]}</span>
                  <br />
                  {e.summary}{' '}
                  <a className="suggest" href={suggestHref(e)} target="_blank" rel="noopener noreferrer">
                    Suggest a fix<span className="sr-only"> to {e.title} (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
      <aside aria-label="Calendar">
        <MonthGrid month={month} day={day} />
      </aside>
    </div>
  )
}
