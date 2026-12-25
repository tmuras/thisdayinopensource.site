import type { CalendarEvent } from '../types'
import { SITE_URL } from './feeds'
import { eventPath } from './route'

const NEW_ISSUE = 'https://github.com/tmuras/thisdayinopensource.site/issues/new'

/** Opens a GitHub issue form that already names the event. */
export function suggestHref(e: CalendarEvent): string {
  const date = e.date_precision === 'month' ? `${e.event_date.slice(0, 7)} (day unknown)` : e.event_date
  const body = [
    '**What should change?**', '', '', '**Source for the correction (link):**', '', '', '---',
    `Event: \`${e.id}\``,
    `Page: ${SITE_URL}${eventPath(e)}`,
    `Date now: ${date}${e.date_verified ? ', checked against a source' : ', not checked yet'}`,
  ].join('\n')
  return `${NEW_ISSUE}?${new URLSearchParams({ title: `Fix: ${e.title} (${e.year})`, body })}`
}
