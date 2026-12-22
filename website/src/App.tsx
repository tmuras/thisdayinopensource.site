import { useCallback, useEffect, useState } from 'react'
import About from './components/About'
import DayView from './components/DayView'
import Header from './components/Header'
import SearchView from './components/SearchView'
import { MONTH_NAMES, shiftDay } from './lib/dates'
import { dayHref, parseHash } from './lib/route'
import type { Category, Route } from './types'

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  const [hidden, setHidden] = useState<Set<Category>>(new Set())

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.title =
      route.page === 'about'
        ? 'About · Open Source Calendarium'
        : route.page === 'search'
        ? 'Search · Open Source Calendarium'
        : `${route.day} ${MONTH_NAMES[route.month - 1]} · Open Source Calendarium`
    window.scrollTo({ top: 0 })
  }, [route])

  const go = useCallback((month: number, day: number) => {
    window.location.hash = dayHref(month, day)
  }, [])

  // Left/right arrows step through days unless the user is typing or using a control.
  useEffect(() => {
    if (route.page !== 'day') return
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null
      if (target && ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON', 'A'].includes(target.tagName)) return
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        const next = shiftDay(route.month, route.day, ev.key === 'ArrowRight' ? 1 : -1)
        go(next.month, next.day)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [route, go])

  const toggle = (category: Category) =>
    setHidden((prev) => {
      const next = new Set(prev)
      if (next.has(category)) next.delete(category)
      else next.add(category)
      return next
    })

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header active={route.page} />
      <main id="main" tabIndex={-1}>
        {route.page === 'about' ? (
          <About />
        ) : route.page === 'search' ? (
          <SearchView initialQuery={route.query ?? ''} />
        ) : (
          <DayView month={route.month} day={route.day} hidden={hidden} onToggle={toggle} onClear={() => setHidden(new Set())} onGo={go} />
        )}
      </main>
      <footer className="site-footer">
        <p>Open Source Calendarium, a tribute to the people and projects behind open source.</p>
        <p><a href="#/about">Sources and credits</a></p>
      </footer>
    </>
  )
}
