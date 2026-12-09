/**
 * Calendar items for a date range: CMS events plus Balinese holy days, keyed by Bali date (WITA, UTC+8).
 */
import { holyDays, pawukon, type HolyDay } from './balinese'
import { PUBLIC_HOLIDAYS, type PublicHoliday } from './holidays'
import { list, safe, emptyList, type CmsEvent, type Temple } from './cms'
import { getTemples, odalanDates } from './odalan'
import { intlLocale, t } from './i18n'

const WITA = 8 * 3600 * 1000

/** "YYYY-MM-DD" in Bali time for an ISO timestamp. */
export const baliDate = (iso: string) => new Date(new Date(iso).getTime() + WITA).toISOString().slice(0, 10)

/** Today in Bali as [year, month (1–12), day]. */
export function baliToday(): [number, number, number] {
  const d = new Date(Date.now() + WITA)
  return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]
}

export const ymd = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`

export type DayItems = { date: string; events: CmsEvent[]; holy: HolyDay[]; holiday?: PublicHoliday; temples: Temple[] }

/** Every day from start to end (inclusive, Bali dates) with its events and holy days. */
export async function calendarRange(start: [number, number, number], end: [number, number, number]): Promise<Map<string, DayItems>> {
  const from = new Date(Date.UTC(start[0], start[1] - 1, start[2]) - WITA).toISOString()
  const to = new Date(Date.UTC(end[0], end[1] - 1, end[2] + 1) - WITA).toISOString()
  // Events that overlap the range: start before the range ends, and end (or start) after it begins.
  const [events, temples] = await Promise.all([safe(
    list<CmsEvent>('events', {
      'where[startDate][less_than]': to,
      'where[or][0][endDate][greater_than_equal]': from,
      'where[or][1][and][0][endDate][exists]': false,
      'where[or][1][and][1][startDate][greater_than_equal]': from,
      sort: 'startDate',
      limit: 500,
      depth: 1,
    }),
    emptyList<CmsEvent>(),
  ), getTemples()])

  const days = new Map<string, DayItems>()
  for (let t = Date.UTC(start[0], start[1] - 1, start[2]); t <= Date.UTC(end[0], end[1] - 1, end[2]); t += 86_400_000) {
    const d = new Date(t)
    const key = d.toISOString().slice(0, 10)
    days.set(key, { date: key, events: [], holy: holyDays(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()), holiday: PUBLIC_HOLIDAYS[key], temples: [] })
  }
  for (const e of events.docs) {
    if (isTentative(e)) continue
    const first = baliDate(e.startDate)
    const last = e.endDate ? baliDate(e.endDate) : first
    for (const [key, day] of days) if (key >= first && key <= last) day.events.push(e)
  }
  const keys = [...days.keys()]
  for (const t of temples) for (const d of odalanDates(t, keys[0], keys[keys.length - 1])) days.get(d)?.temples.push(t)
  return days
}

/** Only the usual month is known: kept off day calendars and .ics files. */
export const isTentative = (e: Pick<CmsEvent, 'datesConfirmed'>) => e.datesConfirmed === false

/** "June 2027" or "July–August 2027" for an event whose exact dates are not announced. */
export function expectedMonths(e: Pick<CmsEvent, 'startDate' | 'endDate'>): string {
  const a = baliDate(e.startDate), b = e.endDate ? baliDate(e.endDate) : a
  const f = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intlLocale(), { ...o, timeZone: 'UTC' }).format(new Date(`${iso.slice(0, 7)}-01T00:00:00Z`))
  if (a.slice(0, 7) === b.slice(0, 7)) return f(a, { month: 'long', year: 'numeric' })
  return `${f(a, { month: 'long' })}–${f(b, { month: 'long', year: 'numeric' })}`
}

/** "Expected in June 2027, dates not announced yet". */
export const expectedLabel = (e: Pick<CmsEvent, 'startDate' | 'endDate'>) =>
  t('event.expected', "Expected in {months}, dates not announced yet", { months: expectedMonths(e) })

/** Days until a Bali date from today (0 = today). */
export function daysUntil(iso: string): number {
  const [y, m, d] = baliToday()
  return Math.round((Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) - Date.UTC(y, m - 1, d)) / 86_400_000)
}

export { pawukon }
