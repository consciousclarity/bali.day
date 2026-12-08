/**
 * "Today in Bali": everything known about one Bali date, computed from the calendars plus
 * live notices from the CMS. Used by /today/, /today.json and the site banner.
 */
import { holyDays, pawukon, type HolyDay } from './balinese'
import { emptyList, list, safe, type CmsEvent, type Notice, type Temple } from './cms'
import { PUBLIC_HOLIDAYS, type PublicHoliday } from './holidays'
import { MOON_DAYS } from './lunar'
import { getTemples, odalanDates } from './odalan'
import { REGULAR, type Regular } from './regular'

const DAY = 86_400_000
const WITA = 8 * 3600_000
const toKey = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const keyMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
export const addDays = (iso: string, n: number) => toKey(keyMs(iso) + n * DAY)
export const baliTodayKey = () => toKey(Date.now() + WITA)

/* ---------- Saka month (sasih) from the published moon table ---------- */

export type SasihInfo = {
  sasih: string
  /** waxing = penanggal, waning = pangelong; purnama/tilem on the day itself. */
  phase: 'waxing' | 'waning' | 'purnama' | 'tilem' | null
  next: { kind: 'purnama' | 'tilem'; date: string; inDays: number } | null
} | null

/**
 * The sasih runs from the day after one Tilem to the next Tilem and takes that Tilem's name.
 * Lunar days occasionally skip (ngunaratri), so we give the phase and the exact days to the next
 * Purnama or Tilem from the published table rather than a penanggal number that could be off by one.
 */
export function sasihOf(iso: string): SasihInfo {
  const moons = Object.entries(MOON_DAYS).sort(([a], [b]) => a.localeCompare(b))
  const nextTilem = moons.find(([d, m]) => d >= iso && m.kind === 'tilem')
  if (!nextTilem) return null
  const today = MOON_DAYS[iso]
  const prev = [...moons].reverse().find(([d]) => d < iso)
  const upcoming = moons.find(([d]) => d > iso)
  const phase = today ? today.kind : prev ? (prev[1].kind === 'tilem' ? 'waxing' : 'waning') : null
  return {
    sasih: nextTilem[1].sasih,
    phase,
    next: upcoming ? { kind: upcoming[1].kind, date: upcoming[0], inDays: Math.round((keyMs(upcoming[0]) - keyMs(iso)) / DAY) } : null,
  }
}

/* ---------- Sunrise and sunset (NOAA approximation, central Bali) ---------- */

export function sunTimes(iso: string, lat = -8.5, lng = 115.2): { sunrise: string; sunset: string } {
  const d = new Date(`${iso}T12:00:00Z`)
  const n = Math.round((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / DAY)
  const g = ((2 * Math.PI) / 365) * (n - 1)
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const rad = (x: number) => (x * Math.PI) / 180
  const ha = (Math.acos(Math.cos(rad(90.833)) / (Math.cos(rad(lat)) * Math.cos(decl)) - Math.tan(rad(lat)) * Math.tan(decl)) * 180) / Math.PI
  const fmt = (utcMin: number) => {
    const m = Math.round(utcMin + 480 + 1440) % 1440
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  }
  return { sunrise: fmt(720 - 4 * (lng + ha) - eq), sunset: fmt(720 - 4 * (lng - ha) - eq) }
}

/* ---------- Live notices ---------- */

let noticeCache: { at: number; docs: Notice[] } | undefined
/** Published notices that have not ended yet (cached for one minute). */
export async function getNotices(): Promise<Notice[]> {
  if (noticeCache && Date.now() - noticeCache.at < 60_000) return noticeCache.docs
  const res = await safe(list<Notice>('notices', { 'where[endsAt][greater_than]': new Date().toISOString(), sort: 'startsAt', limit: 100, depth: 1 }), emptyList<Notice>())
  noticeCache = { at: Date.now(), docs: res.docs }
  return res.docs
}

/* ---------- One day ---------- */

export type Ceremony = { temple: Temple; peak: string; day: number; of: number }
export type Advice = { level: 'info' | 'important' | 'urgent'; text: string; href?: string }
export type BaliDay = {
  date: string
  pawukon: ReturnType<typeof pawukon>
  sasih: SasihInfo
  sun: { sunrise: string; sunset: string }
  holy: HolyDay[]
  holiday?: PublicHoliday
  ceremonies: Ceremony[]
  events: CmsEvent[]
  regular: Regular[]
  notices: Notice[]
  advice: Advice[]
}

const nameOf = (t: Temple) => (t.odalan.ceremony && t.odalan.ceremony !== 'Odalan' ? `${t.odalan.ceremony} at ${t.name}` : `Odalan at ${t.name}`)

/** Everything for one Bali date. Notices are those active at any time that day. */
export async function baliDay(iso: string): Promise<BaliDay> {
  const [y, m, d] = iso.split('-').map(Number)
  const dayStart = new Date(keyMs(iso) - WITA).toISOString()
  const dayEnd = new Date(keyMs(iso) + DAY - WITA).toISOString()
  const [temples, events, notices] = await Promise.all([
    getTemples(),
    safe(list<CmsEvent>('events', {
      'where[startDate][less_than]': dayEnd,
      'where[or][0][endDate][greater_than_equal]': dayStart,
      'where[or][1][and][0][endDate][exists]': false,
      'where[or][1][and][1][startDate][greater_than_equal]': dayStart,
      sort: 'startDate', limit: 50, depth: 1,
    }), emptyList<CmsEvent>()),
    getNotices(),
  ])

  // Ceremonies at their peak today, or still running from a recent peak.
  const ceremonies: Ceremony[] = []
  for (const t of temples) {
    const of = Math.max(1, t.odalan.days ?? 1)
    for (const peak of odalanDates(t, addDays(iso, -(of - 1)), iso)) {
      ceremonies.push({ temple: t, peak, day: Math.round((keyMs(iso) - keyMs(peak)) / DAY) + 1, of })
    }
  }
  ceremonies.sort((a, b) => a.day - b.day || a.temple.name.localeCompare(b.temple.name))

  const holy = holyDays(y, m, d)
  const holiday = PUBLIC_HOLIDAYS[iso]
  const activeNotices = notices.filter((n) => n.startsAt < dayEnd && n.endsAt > dayStart)
  const isNyepi = events.docs.some((e) => /nyepi/i.test(e.title) && e.type === 'holiday')

  /* Practical advice that follows from the calendar. */
  const advice: Advice[] = []
  if (isNyepi) advice.push({ level: 'urgent', text: 'Nyepi: from 6 am until 6 am tomorrow the whole island is silent. No traffic, no lights, no going out; the airport is closed. Stay in your hotel or villa.' })
  for (const c of ceremonies) {
    if (c.temple.visitors === 'closed') advice.push({ level: 'important', text: `${c.temple.name} is closed to tourists for the ceremony (day ${c.day} of about ${c.of}).`, href: `/temples/${c.temple.slug}/` })
  }
  const majors = holy.filter((h) => h.major)
  for (const h of majors) {
    advice.push({ level: 'important', text: `${h.name}: ${h.tips?.length ? h.tips.slice(0, 2).join(' ') : 'temples are busy and some roads close for processions; allow extra time.'}`, href: `/events/balinese-calendar/${h.slug}/` })
  }
  if (holiday?.type === 'national') advice.push({ level: 'info', text: `${holiday.name} is a public holiday: banks and government offices are closed.` })
  const big = ceremonies.filter((c) => c.day === 1 && c.temple.visitors !== 'closed')
  if (big.length) advice.push({ level: 'info', text: `Expect crowds and slow traffic near ${big.map((c) => c.temple.name).join(', ')}. Visitors in temple dress can watch respectfully.` })
  if (holy.some((h) => h.slug === 'purnama')) advice.push({ level: 'info', text: 'Full moon: temples across Bali hold prayers, so it is a good day to see a ceremony.' })
  if (holy.some((h) => h.slug === 'kajeng-kliwon')) advice.push({ level: 'info', text: 'Kajeng Kliwon: you will see small offerings at gates and crossroads; please step around them.' })
  // Nyepi coming up within a week.
  for (let i = 1; i <= 7; i++) {
    const k = addDays(iso, i)
    if (PUBLIC_HOLIDAYS[k]?.name.startsWith('Nyepi')) {
      const when = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${k}T00:00:00Z`))
      advice.push({ level: 'important', text: `Nyepi is ${i === 1 ? 'tomorrow' : `in ${i} days`}, ${when}: the island and the airport close for 24 hours from 6 am. Plan flights and supplies around it.`, href: `/today/?date=${k}` })
    }
  }

  return {
    date: iso,
    pawukon: pawukon(y, m, d),
    sasih: sasihOf(iso),
    sun: sunTimes(iso),
    holy,
    holiday,
    ceremonies,
    events: events.docs,
    regular: isNyepi ? [] : REGULAR,
    notices: activeNotices,
    advice,
  }
}

export { nameOf as ceremonyName }
