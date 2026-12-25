import { decadeMeta } from '../lib/feeds'
import { decadeHref, yearHref, yearsHref } from '../lib/route'
import { BY_YEAR, DECADES, YEARS, decadeOf, neighbours } from '../lib/years'
import EventRows from './EventRows'
import PrevNext from './PrevNext'
import ShareButton from './ShareButton'

export default function DecadeView({ decade }: { decade: number }) {
  const years = YEARS.filter((y) => decadeOf(y) === decade)
  const count = years.reduce((n, y) => n + BY_YEAR.get(y)!.length, 0)
  const meta = decadeMeta(decade)
  return (
    <section aria-labelledby="decade-title" className="topic">
      <PrevNext {...neighbours(DECADES, decade)} href={decadeHref} label={(d) => `${d}s`} />
      <h1 id="decade-title">{decade}s</h1>
      <p className="muted">
        {count === 0 ? 'Nothing recorded for this decade yet' : `${count} ${count === 1 ? 'event' : 'events'}, in date order`}
      </p>
      {count > 0 && <ShareButton key={meta.path} path={meta.path} title={meta.title} />}
      {years.map((y) => (
        <div key={y}>
          <h2><a href={yearHref(y)}>{y}</a></h2>
          <EventRows events={BY_YEAR.get(y)!} />
        </div>
      ))}
      <p><a href={yearsHref()}>All years</a></p>
    </section>
  )
}
