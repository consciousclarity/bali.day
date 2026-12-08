/**
 * Temple anniversaries (odalan) computed from each temple's rule, and the cached list of temples.
 * Pawukon rules repeat every 210 days; Saka rules use the published full/new moon table, so they
 * are only known as far ahead as that table goes (see lunar.ts).
 */
import { currentLocale, localizedRecord, t as tr } from './i18n'
import { pawukon } from './balinese'
import { emptyList, list, safe, type Temple } from './cms'
import { MOON_DAYS } from './lunar'

const DAY = 86_400_000
const key = (t: number) => new Date(t).toISOString().slice(0, 10)

const cache = new Map<string, { at: number; temples: Temple[] }>()
/** Published temples in the current language, cached for 10 minutes. */
export async function getTemples(): Promise<Temple[]> {
  const lang = currentLocale()
  const hit = cache.get(lang)
  if (hit && Date.now() - hit.at < 600_000) return hit.temples
  const res = await safe(list<Temple>('temples', { limit: 1000, sort: 'name', depth: 1 }), emptyList<Temple>())
  if (res.docs.length) cache.set(lang, { at: Date.now(), temples: res.docs })
  return res.docs
}

/** Peak dates (YYYY-MM-DD) of a temple's odalan between two dates, inclusive. */
export function odalanDates(t: Temple, from: string, to: string): string[] {
  const out: string[] = []
  const o = t.odalan
  if (o?.system === 'pawukon' && o.wuku && o.saptawara) {
    for (let ms = Date.parse(`${from}T00:00:00Z`); ms <= Date.parse(`${to}T00:00:00Z`); ms += DAY) {
      const d = new Date(ms)
      const p = pawukon(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
      if (p.wuku === o.wuku && p.saptawara === o.saptawara) out.push(key(ms))
    }
  } else if (o?.system === 'saka' && o.sasih && o.moon) {
    for (const [date, m] of Object.entries(MOON_DAYS)) {
      if (date >= from && date <= to && m.kind === o.moon && m.sasih === o.sasih) out.push(date)
    }
    out.sort()
  }
  return out
}

/** Next `count` odalan dates from today (Bali), looking up to ~14 months ahead. */
export function nextOdalan(t: Temple, today: string, count = 3): string[] {
  const until = key(Date.parse(`${today}T00:00:00Z`) + 430 * DAY)
  return odalanDates(t, today, until).slice(0, count)
}

/** Human description of the rule, e.g. "Buda Wage Langkir, every 210 days". */
export function ruleText(t: Temple): string {
  const o = t.odalan
  if (o?.system === 'pawukon') return tr('temple.rule.pawukon', '{day}, every 210 days', { day: `${o.saptawara} ${o.pancawara ?? ''} ${o.wuku}`.replace(/\s+/g, ' ') })
  if (o?.system === 'saka') return tr('temple.rule.saka', '{moon} of sasih {sasih}, once a year', { moon: o.moon === 'tilem' ? 'Tilem' : 'Purnama', sasih: o.sasih ?? '' })
  return ''
}

export const KIND_LABEL: Record<string, string> = localizedRecord('temple.kind', {
  'sad-kahyangan': 'Sad Kahyangan',
  'kahyangan-jagat': 'Kahyangan Jagat',
  sea: 'Sea temple',
  water: 'Lake temple',
  royal: 'Royal temple',
  village: 'Village temple',
  other: 'Temple',
})
export const VISITOR_LABEL: Record<string, string> = localizedRecord('temple.visitors', {
  welcome: 'Visitors welcome in temple dress',
  outer: 'Visitors may watch from the outer courtyard',
  closed: 'Closed to tourists during the ceremony',
})
