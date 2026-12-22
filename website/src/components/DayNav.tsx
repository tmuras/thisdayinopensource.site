import { MONTH_NAMES, daysInMonth, shiftDay, today } from '../lib/dates'
import { randomDay } from '../lib/events'

interface Props {
  month: number
  day: number
  onGo: (month: number, day: number) => void
}

export default function DayNav({ month, day, onGo }: Props) {
  const prev = shiftDay(month, day, -1)
  const next = shiftDay(month, day, 1)
  const t = today()
  // Prerendered pages are read on any date, so they never say "Today".
  const isToday = !import.meta.env.SSR && t.month === month && t.day === day

  const setMonth = (m: number) => onGo(m, Math.min(day, daysInMonth(m)))

  return (
    <div className="daynav" role="group" aria-label="Choose a day">
      <button type="button" onClick={() => onGo(prev.month, prev.day)} aria-label={`Previous day, ${prev.day} ${MONTH_NAMES[prev.month - 1]}`}>
        ←
      </button>
      <label className="sr-only" htmlFor="pick-month">Month</label>
      <select id="pick-month" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
        {MONTH_NAMES.map((name, i) => (
          <option key={name} value={i + 1}>{name}</option>
        ))}
      </select>
      <label className="sr-only" htmlFor="pick-day">Day</label>
      <select id="pick-day" value={day} onChange={(e) => onGo(month, Number(e.target.value))}>
        {Array.from({ length: daysInMonth(month) }, (_, i) => i + 1).map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
      <button type="button" onClick={() => onGo(next.month, next.day)} aria-label={`Next day, ${next.day} ${MONTH_NAMES[next.month - 1]}`}>
        →
      </button>
      <button type="button" className="ghost" onClick={() => onGo(t.month, t.day)} disabled={isToday}>
        Today
      </button>
      <button type="button" className="ghost" onClick={() => { const r = randomDay(); onGo(r.month, r.day) }}>
        Surprise me
      </button>
    </div>
  )
}
