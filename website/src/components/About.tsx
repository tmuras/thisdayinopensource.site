import { ALL_EVENTS, CATEGORY_LABELS, CATEGORY_ORDER } from '../lib/events'
import { assetHref } from '../lib/route'

export default function About() {
  const checked = ALL_EVENTS.filter((e) => e.date_verified).length
  return (
    <article className="about">
      <h1>About the Calendarium</h1>
      <p>
        <em>Calendarium</em> is the Latin word for a register of days. This site keeps one for open source: the people who wrote
        the code, the projects and organisations that grew from it, and the licences and court cases that shaped it. It is
        a small tribute to everyone who gave their work away so that others could build on it.
      </p>
      <p>
        It holds {ALL_EVENTS.length} entries. {checked} of them have a date checked against a source, shown with
        a “date checked” mark. Where sources disagree, the card says which date was used.
      </p>

      <h2>Contributing</h2>
      <p>
        Contributions are welcome: add or correct an entry by sending a pull request to{' '}
        <a href="https://github.com/tmuras/thisdayinopensource.site" target="_blank" rel="noopener noreferrer">
          github.com/tmuras/thisdayinopensource.site
        </a>. The code is under the MIT licence and our event data under CC0; imported entries keep their source’s terms.
        By contributing, you agree to license your work the same way.
      </p>

      <p>To correct a single entry, use the “Suggest a fix” link on its card. It opens a GitHub issue that already names the event.</p>

      <h2 id="data">Using the data</h2>
      <p>The events are also published as JSON files, free to use from any site:</p>
      <ul>
        <li><a href={assetHref('api/12-25.json')}><code>/api/12-25.json</code></a>: one day, by month and day</li>
        <li><a href={assetHref('api/events.json')}><code>/api/events.json</code></a>: everything</li>
        <li><a href={assetHref('api/events.schema.json')}><code>/api/events.schema.json</code></a>: what each field means</li>
      </ul>
      <p>
        Each event names the licence of its text in <code>license</code>, because imported entries are not CC0. Pictures have their
        own licence, in <code>image</code>.
      </p>

      <h2>What the types mean</h2>
      <ul className="plain">
        {CATEGORY_ORDER.map((c) => (
          <li key={c}><span className={`chip cat-${c}`}>{CATEGORY_LABELS[c]}</span></li>
        ))}
      </ul>

      <h2>Sources and credits</h2>
      <ul>
        <li>
          <a href="https://anniv.co" target="_blank" rel="noopener noreferrer">Open Anniversary</a> by Nick Vidal,{' '}
          <a href={assetHref('licenses/open-anniversary-MIT.txt')} target="_blank" rel="noopener noreferrer">MIT licence</a>:
          open movement timelines. Many of its summaries repeat passages of Wikipedia articles, so that text is also available under{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA</a>.
          Entries that only give a month or year are listed under the month.
        </li>
        <li>
          <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata</a> (CC0) and{' '}
          <a href="https://www.wikipedia.org" target="_blank" rel="noopener noreferrer">Wikipedia</a>: birth, death and release dates.
        </li>
        <li>
          <a href="https://www.i-programmer.info/news/82-heritage.html" target="_blank" rel="noopener noreferrer">I Programmer</a>:
          heritage news that led to several entries, with dates confirmed against Microsoft, the Computer History Museum and other primary sources.
        </li>
        <li>
          Pictures: mostly from{' '}
          <a href="https://commons.wikimedia.org" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>, resized. Each one keeps its own
          licence, named under the picture. Logos may be trademarks of their owners and are shown only to illustrate the event;
          they don’t imply endorsement.
        </li>
        <li>Project sites, press releases and court records, linked from each entry.</li>
        <li>
          <a href="https://www.acm.org/education/otd-in-computing-history" target="_blank" rel="noopener noreferrer">ACM, On This Day in Computing History</a>:
          two entries, summarised in our own words.
        </li>
      </ul>
      <p className="muted">Navigate with the arrow keys, the day pickers or the month grid.</p>
    </article>
  )
}
