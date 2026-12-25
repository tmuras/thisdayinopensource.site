// The JSON files under /api/, written at build time so that other sites can reuse the data.
import type { CalendarEvent } from '../types'
import { dayKey } from './dates'
import { ALL_EVENTS, eventsOn } from './events'
import { SITE_URL, allDays } from './feeds'
import { eventPath } from './route'

export const LICENSE_INFO = 'https://github.com/tmuras/thisdayinopensource.site/blob/main/data/README.md'

/** Licence of an event's text as an SPDX expression. See data/README.md; pictures name their own licence. */
export function eventLicense(e: CalendarEvent): string {
  return e.source?.includes('Open Anniversary') ? 'MIT AND CC-BY-SA-4.0' : 'CC0-1.0'
}

const absolute = (path: string) => (/^https?:/.test(path) ? path : `${SITE_URL}/${path}`)

export function apiEvent(e: CalendarEvent) {
  return {
    ...e,
    ...(e.image && { image: { ...e.image, src: absolute(e.image.src), license_url: absolute(e.image.license_url) } }),
    page_url: SITE_URL + eventPath(e),
    license: eventLicense(e),
  }
}

/** File names under /api/ and their contents. A day's file leaves out events whose exact day is unknown. */
export function buildApi(refYear: number): { name: string; data: unknown }[] {
  const wrap = (events: CalendarEvent[]) => ({ version: 1, license_info: LICENSE_INFO, events: events.map(apiEvent) })
  return [
    { name: 'events.json', data: wrap(ALL_EVENTS) },
    ...allDays().map(({ month, day }) => ({
      name: `${dayKey(month, day)}.json`,
      data: { date: dayKey(month, day), ...wrap(eventsOn(month, day, refYear)) },
    })),
  ]
}

interface Schema {
  $defs: { event: { required: string[]; properties: Record<string, unknown> } }
}

/** The schema of data/events.json plus what `apiEvent` adds. */
export function apiSchema(source: Schema) {
  const { event } = source.$defs
  return {
    ...source,
    title: 'This Day in Open Source: /api/ files',
    $defs: {
      ...source.$defs,
      event: {
        ...event,
        required: [...event.required, 'page_url', 'license'],
        properties: {
          ...event.properties,
          page_url: { type: 'string', format: 'uri', description: 'Link to the event on the site. In image, src and license_url are full URLs too' },
          license: { type: 'string', description: 'Licence of the text, as an SPDX expression. The picture has its own, in image' },
        },
      },
    },
  }
}
