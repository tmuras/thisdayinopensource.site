import type { Route } from '../types'
import { BASE, aboutHref, searchHref, topicsHref } from '../lib/route'

interface Props {
  active: Route['page']
}

export default function Header({ active }: Props) {
  return (
    <header className="site-header">
      <a className="brand" href={BASE} aria-label="Open Source Calendarium, today">
        <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="7" />
          <path d="M9 11h14M9 16h14M9 21h9" />
        </svg>
        <span>
          Open Source <strong>Calendarium</strong>
        </span>
      </a>
      <nav aria-label="Main">
        <a href={BASE} aria-current={active === 'day' ? 'page' : undefined}>Calendar</a>
        <a href={topicsHref()} aria-current={active === 'topics' ? 'page' : active === 'topic' || active === 'person' ? 'true' : undefined}>Topics</a>
        <a href={searchHref()} aria-current={active === 'search' ? 'page' : undefined}>Search</a>
        <a href={aboutHref()} aria-current={active === 'about' ? 'page' : undefined}>About</a>
      </nav>
    </header>
  )
}
