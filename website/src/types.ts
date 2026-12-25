export type Category =
  | 'release'
  | 'founding'
  | 'milestone'
  | 'conference'
  | 'observance'
  | 'birthday'
  | 'memorial'

export interface CalendarEvent {
  id: string
  month: number
  day: number
  title: string
  summary: string
  /** Date of the original event, YYYY-MM-DD */
  event_date: string
  year: number
  url: string | null
  category: Category
  tags: string[]
  people: string[]
  source?: string
  date_verified?: boolean
  date_note?: string
  /** Set when only the month (not the day) is known */
  date_precision?: 'month'
  image?: EventImage
  /** Further reading or watching beyond the main source in `url` */
  links?: ExtraLink[]
  /** Ids of other events to show as "See also" links */
  related?: string[]
}

export interface EventImage {
  /** Path under public/ */
  src: string
  /** Shown under the picture, without a final full stop */
  caption?: string
  alt: string
  /** Author and licence, shown under the picture */
  credit: string
  source_url: string
  license_url: string
}

export interface ExtraLink {
  url: string
  /** Shown as the link text */
  title: string
  kind?: 'video' | 'audio' | 'article' | 'book'
}

export interface Route {
  page: 'day' | 'about' | 'search' | 'topics' | 'topic' | 'person' | 'years' | 'year' | 'decade' | 'anniversaries'
  month: number
  day: number
  /** Search text, for the search page */
  query?: string
  /** Which topic or person, for their pages */
  slug?: string
  /** Which year, or the first year of a decade, for the year, decade and anniversaries pages */
  year?: number
}
