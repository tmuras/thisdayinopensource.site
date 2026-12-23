import { topicHref } from '../lib/route'
import { TOPICS, type Topic } from '../lib/topics'

function List({ items }: { items: Topic[] }) {
  return (
    <ul className="topic-list">
      {items.map((t) => (
        <li key={t.slug}>
          <a href={topicHref(t.kind, t.slug)}>{t.name}</a> <span className="count">{t.events.length}<span className="sr-only"> events</span></span>
        </li>
      ))}
    </ul>
  )
}

export default function TopicsView() {
  return (
    <section className="topic">
      <h1>Topics and people</h1>
      <p className="muted">Pick one to see its events in date order.</p>
      <h2>Topics</h2>
      <List items={TOPICS.topics} />
      <h2>People</h2>
      <List items={TOPICS.people} />
    </section>
  )
}
