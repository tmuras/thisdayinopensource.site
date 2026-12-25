import { ordinal } from '../lib/dates'
import { SITE_URL, anniversariesMeta } from '../lib/feeds'
import { anniversariesHref, assetHref } from '../lib/route'
import { ANNIVERSARY_YEARS, anniversariesIn, neighbours } from '../lib/years'
import type { CalendarEvent } from '../types'
import EventRows from './EventRows'
import PrevNext from './PrevNext'
import ShareButton from './ShareButton'

export default function AnniversariesView({ year }: { year: number }) {
  const { big, other } = anniversariesIn(year)
  const meta = anniversariesMeta(year)
  const note = (e: CalendarEvent) => <> <span className="badge">{ordinal(year - e.year)}</span> <span className="muted">since {e.year}</span></>
  return (
    <section aria-labelledby="anniversaries-title" className="topic">
      <PrevNext {...neighbours(ANNIVERSARY_YEARS, year)} href={anniversariesHref} label={String} />
      <h1 id="anniversaries-title">Anniversaries in {year}</h1>
      <p className="muted">{big.length + other.length} round anniversaries, in calendar order</p>
      <ShareButton key={meta.path} path={meta.path} title={meta.title} />
      <p>
        Get the big ones in your calendar app: <a href={`webcal://${new URL(SITE_URL).host}/anniversaries.ics`}>subscribe</a> or{' '}
        <a href={assetHref('anniversaries.ics')} download>download</a>.
      </p>
      <h2>Big anniversaries <span className="count">{big.length}</span></h2>
      <p className="muted">Every tenth year, and the 25th and 75th.</p>
      <EventRows events={big} note={note} />
      <h2>Other five-year anniversaries <span className="count">{other.length}</span></h2>
      <EventRows events={other} note={note} />
    </section>
  )
}
