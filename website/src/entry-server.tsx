// Used only at build time, by scripts/prerender.mjs.
import { renderToString } from 'react-dom/server'
import App from './App'
import { eventsOn } from './lib/events'
import {
  SITE_DESCRIPTION, SITE_NAME, allDays, anniversariesMeta, dayMeta, decadeMeta, topicMeta, yearMeta, type PageMeta,
} from './lib/feeds'
import { TOPICS } from './lib/topics'
import { ANNIVERSARY_YEARS, DECADES, YEARS } from './lib/years'
import type { Route } from './types'

export { apiSchema, buildApi } from './lib/api'
export { buildAnniversariesIcs, buildDailyFeeds, buildIcs, buildPost, buildSitemap, escapeHtml, headTags } from './lib/feeds'

export interface Page {
  meta: PageMeta
  /** Empty for the front page and /anniversaries/, whose content depends on the visitor's date */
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
    {
      meta: { title: `Topics and people · ${SITE_NAME}`, description: 'Browse open source history by topic or person, from Linux and the GPL to Linus Torvalds.', path: '/topics/' },
      html: render({ page: 'topics', ...extra }),
    },
    ...[...TOPICS.topics, ...TOPICS.people].map((t) => ({
      meta: topicMeta(t),
      html: render({ page: t.kind, slug: t.slug, ...extra }),
    })),
    {
      meta: { title: `Years · ${SITE_NAME}`, description: 'Browse open source history by year and decade.', path: '/year/' },
      html: render({ page: 'years', ...extra }),
    },
    ...DECADES.map((year) => ({ meta: decadeMeta(year), html: render({ page: 'decade', year, ...extra }) })),
    ...YEARS.map((year) => ({ meta: yearMeta(year), html: render({ page: 'year', year, ...extra }) })),
    {
      // Shows the visitor's year, so its content is not prerendered, like the front page.
      meta: { title: `Anniversaries · ${SITE_NAME}`, description: 'Round anniversaries in open source this year.', path: '/anniversaries/' },
      html: '',
    },
    ...ANNIVERSARY_YEARS.map((year) => ({ meta: anniversariesMeta(year), html: render({ page: 'anniversaries', year, ...extra }) })),
    ...allDays().map(({ month, day }) => ({
      meta: dayMeta(month, day, eventsOn(month, day, refYear)),
      html: render({ page: 'day', month, day }),
    })),
  ]
}
