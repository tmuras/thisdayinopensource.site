import { CATEGORY_LABELS, anniversaryLabel, anniversaryYears, eventById, hostname, yearsAgoLabel } from '../lib/events'
import { assetHref, dayHref, topicHref } from '../lib/route'
import { topicsOf } from '../lib/topics'
import type { CalendarEvent, ExtraLink } from '../types'

const LINK_ICONS: Record<NonNullable<ExtraLink['kind']>, string> = {
  video: '▶',
  audio: '♫',
  article: '¶',
  book: '📖',
}

interface Props {
  event: CalendarEvent
  refYear: number
  showDate?: boolean
}

export default function EventCard({ event, refYear, showDate = false }: Props) {
  const anniversary = anniversaryYears(event, refYear)
  const topics = topicsOf(event)
  const dateLabel = event.date_precision === 'month' ? `${event.year}, exact day unknown` : new Date(`${event.event_date}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  })
  return (
    <article className={`card cat-${event.category}`}>
      <div className="card-year">
        <span className="year-num">{event.year}</span>
        <span className="year-ago">{yearsAgoLabel(event, refYear)}</span>
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span className="chip">{CATEGORY_LABELS[event.category]}</span>
          {anniversary !== null && <span className="badge">{anniversaryLabel(anniversary)}</span>}
        </div>
        <h3>{event.title}</h3>
        <p>{event.summary}</p>
        {event.image && (
          <figure className="card-image">
            <img src={assetHref(event.image.src)} alt={event.image.alt} loading="lazy" />
            <figcaption>
              {event.image.caption && <span className="caption">{event.image.caption}. </span>}
              <a href={event.image.source_url} target="_blank" rel="noopener noreferrer">Image</a>: {event.image.credit}.{' '}
              <a href={assetHref(event.image.license_url)} target="_blank" rel="noopener noreferrer">Licence</a>
            </figcaption>
          </figure>
        )}
        <footer className="card-foot">
          {showDate && <span className="muted">{dateLabel}</span>}
          {event.date_verified && (
            <span className="verified" title={event.date_note ?? 'The date was checked against a source'}>
              ✓ date checked
            </span>
          )}
          {event.url && (
            <a href={event.url} target="_blank" rel="noopener noreferrer">
              {hostname(event.url)} <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {event.links?.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
              {link.kind && <span aria-hidden="true">{LINK_ICONS[link.kind]} </span>}
              {link.title}
              <span className="sr-only">
                {link.kind && ` (${link.kind})`} (opens in a new tab)
              </span>
            </a>
          ))}
          {event.related?.map((id) => {
            const other = eventById(id)
            if (!other) return null
            return (
              <a key={id} href={dayHref(other.month, other.day)} className="related">
                See also: {other.title} ({other.year})
              </a>
            )
          })}
        </footer>
        {topics.length > 0 && (
          <p className="card-topics">
            <span className="muted">More on: </span>
            {topics.map((t, i) => (
              <span key={`${t.kind}:${t.slug}`}>{i > 0 && ', '}<a href={topicHref(t.kind, t.slug)}>{t.name}</a></span>
            ))}
          </p>
        )}
      </div>
    </article>
  )
}
