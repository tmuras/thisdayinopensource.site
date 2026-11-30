/** Days per month in a leap year: the calendar has no year, so 29 February exists. */
export const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const

export function daysInMonth(month: number): number {
  return DAYS_IN_MONTH[month - 1] ?? 31
}

export function isValidDay(month: number, day: number): boolean {
  return Number.isInteger(month) && Number.isInteger(day) && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(month)
}

export function dayKey(month: number, day: number): string {
  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Position of a month/day in the (leap) year, 0-based. */
export function dayOfYear(month: number, day: number): number {
  let n = 0
  for (let m = 1; m < month; m++) n += daysInMonth(m)
  return n + day - 1
}

const TOTAL_DAYS = 366

export function fromDayOfYear(index: number): { month: number; day: number } {
  let i = ((index % TOTAL_DAYS) + TOTAL_DAYS) % TOTAL_DAYS
  for (let m = 1; m <= 12; m++) {
    if (i < daysInMonth(m)) return { month: m, day: i + 1 }
    i -= daysInMonth(m)
  }
  return { month: 12, day: 31 }
}

/** Moves by whole days, wrapping around the year. */
export function shiftDay(month: number, day: number, delta: number): { month: number; day: number } {
  return fromDayOfYear(dayOfYear(month, day) + delta)
}

/** Shortest distance in days between two month/days, wrapping around the year. */
export function dayDistance(a: { month: number; day: number }, b: { month: number; day: number }): number {
  const d = Math.abs(dayOfYear(a.month, a.day) - dayOfYear(b.month, b.day))
  return Math.min(d, TOTAL_DAYS - d)
}

export function today(now: Date = new Date()): { month: number; day: number; year: number } {
  return { month: now.getMonth() + 1, day: now.getDate(), year: now.getFullYear() }
}

export function ordinal(n: number): string {
  const v = n % 100
  if (v >= 11 && v <= 13) return `${n}th`
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`
}
