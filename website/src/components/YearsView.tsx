import { decadeHref, yearHref } from '../lib/route'
import { BY_YEAR, DECADES, YEARS, decadeOf } from '../lib/years'

export default function YearsView() {
  return (
    <section className="topic">
      <h1>Years</h1>
      <p className="muted">Pick a year or a decade to see what happened in it.</p>
      {[...DECADES].reverse().map((decade) => (
        <div key={decade}>
          <h2><a href={decadeHref(decade)}>{decade}s</a></h2>
          <ul className="year-list">
            {YEARS.filter((y) => decadeOf(y) === decade).map((y) => (
              <li key={y}>
                <a href={yearHref(y)}>{y}</a> <span className="count">{BY_YEAR.get(y)!.length}<span className="sr-only"> events</span></span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
