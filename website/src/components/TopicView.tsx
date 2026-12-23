import { topicMeta } from '../lib/feeds'
import { topicsHref } from '../lib/route'
import { findTopic, type TopicKind } from '../lib/topics'
import EventList from './EventList'
import ShareButton from './ShareButton'

export default function TopicView({ kind, slug }: { kind: TopicKind; slug: string }) {
  const topic = findTopic(kind, slug)
  const back = <p><a href={topicsHref()}>All topics and people</a></p>
  if (!topic) {
    return (
      <section className="topic">
        <h1>Page not found</h1>
        <p>There is no page for this {kind}.</p>
        {back}
      </section>
    )
  }
  const { events, name } = topic
  const first = events[0]!.year
  const last = events[events.length - 1]!.year
  const meta = topicMeta(topic)
  return (
    <section aria-labelledby="topic-title" className="topic">
      <h1 id="topic-title">{name}</h1>
      <p className="muted">
        {events.length} events, {first === last ? first : `${first} to ${last}`}, oldest first
      </p>
      <ShareButton key={meta.path} path={meta.path} title={meta.title} />
      <EventList events={events} />
      {back}
    </section>
  )
}
