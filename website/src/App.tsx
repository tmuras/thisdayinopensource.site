import { useCallback, useEffect, useState } from 'react'
import About from './components/About'
import AnniversariesView from './components/AnniversariesView'
import DayView from './components/DayView'
import DecadeView from './components/DecadeView'
import Header from './components/Header'
import SearchView from './components/SearchView'
import TopicView from './components/TopicView'
import TopicsView from './components/TopicsView'
import YearView from './components/YearView'
import YearsView from './components/YearsView'
import { MONTH_NAMES, shiftDay } from './lib/dates'
import { SITE_NAME, SITE_URL } from './lib/feeds'
import { BASE, aboutHref, assetHref, dayHref, parsePath, topicsHref } from './lib/route'
import { findTopic } from './lib/topics'
import type { Category, Route } from './types'

/** The id in a `#...` part of an address, or an empty string. */
export function anchorOf(hash: string): string {
  try {
    return decodeURIComponent(hash.slice(1))
  } catch {
    return ''
  }
}

const PAGE_TITLES: Partial<Record<Route['page'], string>> = {
  about: 'About', search: 'Search', topics: 'Topics and people', years: 'Years',
}

function pageTitle(route: Route): string {
  switch (route.page) {
    case 'day': return `${route.day} ${MONTH_NAMES[route.month - 1]}`
    case 'year': return `${route.year}`
    case 'decade': return `The ${route.year}s`
    case 'anniversaries': return `Anniversaries in ${route.year}`
    case 'topic':
    case 'person': return findTopic(route.page, route.slug ?? '')?.name ?? 'Page not found'
    default: return PAGE_TITLES[route.page] ?? SITE_NAME
  }
}

export default function App({ initialRoute, initialAnchor = '' }: { initialRoute: Route; initialAnchor?: string }) {
  const [route, setRoute] = useState<Route>(initialRoute)
  const [hidden, setHidden] = useState<Set<Category>>(new Set())
  // The event that the address points at. An object, so that following the same link again scrolls again.
  const [target, setTarget] = useState({ anchor: initialAnchor })

  // Runs after the view has rendered. The browser can't do this itself, because the cards are not there when it looks.
  useEffect(() => {
    if (target.anchor) document.getElementById(target.anchor)?.scrollIntoView()
  }, [target])

  const navigate = useCallback((href: string) => {
    const url = new URL(href, window.location.href)
    const next = parsePath(url.pathname, url.search)
    if (!next) return false
    if (url.href !== window.location.href) window.history.pushState(null, '', url)
    const anchor = anchorOf(url.hash)
    setRoute(next)
    setTarget({ anchor })
    // The event may be of a type that the visitor has filtered out.
    if (anchor) setHidden(new Set())
    else window.scrollTo({ top: 0 })
    return true
  }, [])

  useEffect(() => {
    const onPop = () => {
      const next = parsePath(window.location.pathname, window.location.search)
      if (!next) return
      setRoute(next)
      setTarget({ anchor: anchorOf(window.location.hash) })
    }
    // Links are ordinary addresses; a plain click on one of our pages switches view without a reload.
    const onClick = (ev: MouseEvent) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return
      const link = (ev.target as Element | null)?.closest?.('a')
      if (!link || link.target || link.origin !== window.location.origin || link.getAttribute('href')?.startsWith('#')) return
      if (navigate(link.href)) ev.preventDefault()
    }
    window.addEventListener('popstate', onPop)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('popstate', onPop)
      document.removeEventListener('click', onClick)
    }
  }, [navigate])

  useEffect(() => {
    document.title = `${pageTitle(route)} · ${SITE_NAME}`
    // Browsers share the canonical address, so keep it in step with the view.
    const path = window.location.pathname
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${SITE_URL}/${path.slice(BASE.length)}`)
  }, [route])

  const go = useCallback((month: number, day: number) => {
    navigate(dayHref(month, day))
  }, [navigate])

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
        ) : route.page === 'topics' ? (
          <TopicsView />
        ) : route.page === 'topic' || route.page === 'person' ? (
          <TopicView kind={route.page} slug={route.slug ?? ''} />
        ) : route.page === 'years' ? (
          <YearsView />
        ) : route.page === 'year' ? (
          <YearView year={route.year!} />
        ) : route.page === 'decade' ? (
          <DecadeView decade={route.year!} />
        ) : route.page === 'anniversaries' ? (
          <AnniversariesView year={route.year!} />
        ) : (
          <DayView target={target.anchor} month={route.month} day={route.day} hidden={hidden} onToggle={toggle} onClear={() => setHidden(new Set())} onGo={go} />
        )}
      </main>
      <footer className="site-footer">
        <p>Open Source Calendarium, a tribute to the people and projects behind open source.</p>
        <p>
          Get each day’s events in your calendar app: <a href={`webcal://${new URL(SITE_URL).host}/calendar.ics`}>subscribe</a> or{' '}
          <a href={assetHref('calendar.ics')} download>download</a>. Or follow the <a href={assetHref('feed.xml')}>RSS feed</a>.
        </p>
        <p><a href={topicsHref()}>Topics and people</a> · <a href={aboutHref()}>Sources and credits</a></p>
      </footer>
    </>
  )
}
