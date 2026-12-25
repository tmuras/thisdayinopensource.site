interface Props {
  prev?: number
  next?: number
  href: (n: number) => string
  label: (n: number) => string
}

/** Links to the pages before and after this one, such as the neighbouring years. */
export default function PrevNext({ prev, next, href, label }: Props) {
  return (
    <nav className="prev-next" aria-label="Previous and next">
      {prev !== undefined && <a href={href(prev)} rel="prev">← {label(prev)}</a>}
      {next !== undefined && <a href={href(next)} rel="next">{label(next)} →</a>}
    </nav>
  )
}
