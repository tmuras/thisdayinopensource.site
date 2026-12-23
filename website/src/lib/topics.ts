// Pages that gather everything about one tag or one person, oldest event first.
import type { CalendarEvent } from '../types'
import { ALL_EVENTS } from './events'

export type TopicKind = 'topic' | 'person'

export interface Topic {
  kind: TopicKind
  slug: string
  name: string
  events: CalendarEvent[]
}

export interface TopicIndex {
  topics: Topic[]
  people: Topic[]
  bySlug: Map<string, Topic>
}

/** Fewer events than this don't make a useful page. */
export const MIN_TOPIC_EVENTS = 3
export const MIN_PERSON_EVENTS = 2

/** Tags that are too vague for a page, or that repeat the event type. */
const HIDDEN_TAGS = new Set(['memorial', 'release', 'open-source', 'kernel', 'ping', 'api', 'web', 'archive', 'legal', 'c', 'advocacy'])

/** Names that can't be made from the tag by adding a capital and spaces. */
const TOPIC_NAMES: Record<string, string> = {
  ai: 'AI', bsd: 'BSD', cncf: 'Cloud Native Computing Foundation', conference: 'Conferences', database: 'Databases', fork: 'Forks',
  foundation: 'Foundations', freebsd: 'FreeBSD', fsf: 'Free Software Foundation', game: 'Games', github: 'GitHub', gnome: 'GNOME', gnu: 'GNU',
  gpl: 'GPL', ipo: 'Stock market launches', javascript: 'JavaScript', kde: 'KDE', lawsuit: 'Lawsuits', licence: 'Licences',
  linuxfoundation: 'Linux Foundation', minix: 'MINIX', mysql: 'MySQL', netbsd: 'NetBSD', nginx: 'nginx', nodejs: 'Node.js', npm: 'npm',
  openbsd: 'OpenBSD', openoffice: 'OpenOffice and LibreOffice', openssh: 'OpenSSH', openssl: 'OpenSSL', openstack: 'OpenStack',
  openstreetmap: 'OpenStreetMap', opensuse: 'openSUSE', osi: 'Open Source Initiative', php: 'PHP', postgresql: 'PostgreSQL',
  'programming-language': 'Programming languages', redhat: 'Red Hat', redis: 'Redis and Valkey', rss: 'RSS', sco: 'SCO',
  'supply-chain': 'Supply chain attacks', suse: 'SUSE', vlc: 'VLC', x11: 'X11', 'project-gutenberg': 'Project Gutenberg',
  'creative-commons': 'Creative Commons',
}

export function slugify(name: string): string {
  return name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function topicName(tag: string): string {
  const words = tag.replace(/-/g, ' ')
  return TOPIC_NAMES[tag] ?? words.charAt(0).toUpperCase() + words.slice(1)
}

const key = (kind: TopicKind, slug: string) => `${kind}:${slug}`

export function buildTopics(events: CalendarEvent[]): TopicIndex {
  const found = new Map<string, Topic>()
  const add = (kind: TopicKind, slug: string, name: string, event: CalendarEvent) => {
    const k = key(kind, slug)
    const topic = found.get(k) ?? { kind, slug, name, events: [] }
    topic.events.push(event)
    found.set(k, topic)
  }
  for (const e of events) {
    for (const tag of e.tags) if (!HIDDEN_TAGS.has(tag)) add('topic', tag, topicName(tag), e)
    for (const person of e.people) add('person', slugify(person), person, e)
  }
  const pick = (kind: TopicKind, min: number) =>
    [...found.values()]
      .filter((t) => t.kind === kind && t.events.length >= min)
      .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
  const topics = pick('topic', MIN_TOPIC_EVENTS)
  const people = pick('person', MIN_PERSON_EVENTS)
  const bySlug = new Map([...topics, ...people].map((t) => [key(t.kind, t.slug), t]))
  for (const t of bySlug.values()) t.events.sort((a, b) => a.event_date.localeCompare(b.event_date) || a.title.localeCompare(b.title))
  return { topics, people, bySlug }
}

export const TOPICS = buildTopics(ALL_EVENTS)

export function findTopic(kind: TopicKind, slug: string, index: TopicIndex = TOPICS): Topic | undefined {
  return index.bySlug.get(key(kind, slug))
}

/** The pages an event appears on, people first. */
export function topicsOf(event: CalendarEvent, index: TopicIndex = TOPICS): Topic[] {
  return [
    ...event.people.map((p) => findTopic('person', slugify(p), index)),
    ...event.tags.map((t) => findTopic('topic', t, index)),
  ].filter((t) => t !== undefined)
}
