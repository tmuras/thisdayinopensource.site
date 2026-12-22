// Used only at build time, by scripts/prerender.mjs.
import { renderToString } from 'react-dom/server'
import App from './App'
import { eventsOn } from './lib/events'
import { SITE_DESCRIPTION, SITE_NAME, allDays, dayMeta, type PageMeta } from './lib/feeds'
import type { Route } from './types'

export { buildFeedDays, buildIcs, buildSitemap, escapeHtml, headTags } from './lib/feeds'

export interface Page {
  meta: PageMeta
  /** Empty for the front page, whose content depends on the visitor's date */
  html: string
}

export function buildPages(refYear: number): Page[] {
  const render = (route: Route) => renderToString(<App initialRoute={route} />)
  const extra = { month: 1, day: 1 }
  return [
    { meta: { title: SITE_NAME, description: SITE_DESCRIPTION, path: '/' }, html: '' },
    {
      meta: { title: `About · ${SITE_NAME}`, description: 'What the Open Source Calendarium is, where its entries come from and how to contribute.', path: '/about/' },
      html: render({ page: 'about', ...extra }),
    },
    {
      meta: { title: `Search · ${SITE_NAME}`, description: 'Search open source history by title, person, tag or summary.', path: '/search/' },
      html: render({ page: 'search', query: '', ...extra }),
    },
    ...allDays().map(({ month, day }) => ({
      meta: dayMeta(month, day, eventsOn(month, day, refYear)),
      html: render({ page: 'day', month, day }),
    })),
  ]
}
