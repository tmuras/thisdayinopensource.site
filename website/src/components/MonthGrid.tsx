import { MONTH_NAMES, daysInMonth } from '../lib/dates'
import { countOn } from '../lib/events'
import { dayHref } from '../lib/route'

interface Props {
  month: number
  day: number
}

export default function MonthGrid({ month, day }: Props) {
  return (
    <nav className="month-grid" aria-label={`Days in ${MONTH_NAMES[month - 1]}`}>
      <h2>{MONTH_NAMES[month - 1]}</h2>
      <ul>
        {Array.from({ length: daysInMonth(month) }, (_, i) => i + 1).map((d) => {
          const n = countOn(month, d)
          return (
            <li key={d}>
              <a
                href={dayHref(month, d)}
                aria-current={d === day ? 'date' : undefined}
                className={n === 0 ? 'empty' : undefined}
                aria-label={`${d} ${MONTH_NAMES[month - 1]}, ${n} ${n === 1 ? 'event' : 'events'}`}
              >
                <span className="dnum">{d}</span>
                <span className="dcount" aria-hidden="true">{n > 0 ? '●'.repeat(Math.min(n, 4)) : ''}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
