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
  /** Further reading or watching beyond the main source in `url` */
  links?: ExtraLink[]
  /** Ids of other events to show as "See also" links */
  related?: string[]
}

export interface ExtraLink {
  url: string
  /** Shown as the link text */
  title: string
  kind?: 'video' | 'audio' | 'article' | 'book'
}

export interface Route {
  page: 'day' | 'about'
  month: number
  day: number
}
