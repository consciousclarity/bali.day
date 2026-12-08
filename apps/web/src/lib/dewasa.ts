/**
 * Dewasa ayu: good (and bad) days for starting things, from the traditional wariga rules.
 *
 * Each dewasa is a fixed combination of the weekday (saptawara) with a lunar day, a wuku or the moon.
 * Rules follow the wariga padewasan as published in Balinese sources (sastrabali.com "Rumus Menghitung
 * Wariga", mudaryaketutblog "Wariga Bali", helaibuku "Kumpulan Indik Padewasan") and were spot-checked
 * against published daily dewasa for Dec 2026 to Mar 2027: only rules that matched are kept (Dewa Setata,
 * Dagdig Krana, Ala Dahat, Prabu Pendah and Purwa Suka were dropped because published days did not follow the rule as written).
 * The list is not exhaustive: printed calendars carry many more dewasa. Descriptions are our own.
 *
 * This is the general calendar only. For weddings, cremations, tooth filing and large ceremonies,
 * families set the day with a priest or wariga expert, who also weighs the people involved.
 */
import { localizedItem, localizedRecord } from './i18n'
import { lunarDay, wewaran } from './wariga'
import { sasihOf } from './sasih'

export type Purpose = 'ceremony' | 'temple' | 'building' | 'business' | 'planting' | 'learning' | 'spiritual' | 'meeting' | 'travel'
export type Dewasa = { slug: string; name: string; when: string; good: boolean; summary: string; purposes: Purpose[]; avoid?: Purpose[] }

type Wd = 'Redite' | 'Soma' | 'Anggara' | 'Buda' | 'Wraspati' | 'Sukra' | 'Saniscara'
type Ctx = { sapta: Wd; panca: string; wuku: string; phase: 'penanggal' | 'pangelong'; days: number[]; purnama: boolean; tilem: boolean; sasih: string | null }

/** Weekday + lunar day. `both` = penanggal or pangelong. 15 means Purnama (penanggal) or Tilem (pangelong). */
const lunar = (table: Partial<Record<Wd, number[]>>, phase: 'penanggal' | 'pangelong' | 'both' = 'penanggal') => (c: Ctx) =>
  (phase === 'both' || c.phase === phase) && (table[c.sapta] ?? []).some((n) => c.days.includes(n))
const wuku = (table: Partial<Record<Wd, string[]>>) => (c: Ctx) => (table[c.sapta] ?? []).includes(c.wuku)
const any = (...fs: ((c: Ctx) => boolean)[]) => (c: Ctx) => fs.some((f) => f(c))

const RULES: (Dewasa & { test: (c: Ctx) => boolean })[] = [
  // Good days
  { slug: 'ayu-nulus', when: 'Sunday 6th, Monday 3rd, Tuesday 7th, Wednesday 12th or 13th, Thursday 5th or Friday 5th day of the waxing moon', name: 'Ayu Nulus', good: true, purposes: ['ceremony', 'business', 'building', 'planting'],
    summary: 'A generally good day: whatever is started should go smoothly. Used for ceremonies, new work and planting.',
    test: lunar({ Redite: [6], Soma: [3], Anggara: [7], Buda: [12, 13], Wraspati: [5], Sukra: [5] }) },
  { slug: 'dewa-ngelayang', when: 'Sunday 6th, Monday 3rd, Tuesday 3rd or 7th, Wednesday 3rd or 13th, Thursday 5th, Friday 1st or Saturday 4th day of the waxing moon, and Wednesday on a full moon', name: 'Dewa Ngelayang', good: true, purposes: ['temple', 'ceremony'],
    summary: 'Good for building shrines and temples, and for ceremonies for the gods and the ancestors.',
    test: lunar({ Redite: [6], Soma: [3], Anggara: [3, 7], Buda: [3, 13, 15], Wraspati: [5], Sukra: [1], Saniscara: [4] }) },
  { slug: 'amerta-dewa', when: 'Sunday 6th, Monday 7th, Tuesday 3rd, Wednesday 2nd, Thursday 5th, Friday 1st or Saturday 4th day of the waxing moon', name: 'Amerta Dewa', good: true, purposes: ['temple', 'ceremony', 'building'],
    summary: 'Good for offerings to the gods, building places of worship, rice barns and kitchens.',
    test: lunar({ Redite: [6], Soma: [7], Anggara: [3], Buda: [2], Wraspati: [5], Sukra: [1], Saniscara: [4] }) },
  { slug: 'subacara', when: 'Sunday 3rd or full moon, Monday 3rd, Tuesday 2nd, 7th or 8th, Wednesday 2nd or 3rd, Thursday 5th, Friday 1st to 3rd, Saturday 4th or 5th day of the waxing moon', name: 'Subacara', good: true, purposes: ['ceremony', 'learning', 'meeting'],
    summary: 'Good for any ceremony, for making plans and rules, appointing people to a role and starting lessons.',
    test: lunar({ Redite: [3, 15], Soma: [3], Anggara: [2, 7, 8], Buda: [2, 3], Wraspati: [5], Sukra: [1, 2, 3], Saniscara: [4, 5] }) },
  { slug: 'sedana-yoga', when: 'Sunday 8th, Monday 3rd, Tuesday 7th, Wednesday 2nd or 3rd, Thursday 4th or 5th, Friday 1st or 6th, Saturday 5th day of the waxing or waning moon; Sunday, Thursday or Saturday on a full or new moon', name: 'Sedana Yoga', good: true, purposes: ['business'],
    summary: 'Good for opening a business, trading and anything meant to bring in income.',
    test: lunar({ Redite: [8, 15], Soma: [3], Anggara: [7], Buda: [2, 3], Wraspati: [4, 5, 15], Sukra: [1, 6], Saniscara: [5, 15] }, 'both') },
  { slug: 'dewasa-ngelayang', when: 'Sunday 1st or 8th, Tuesday 7th, Wednesday 2nd, Thursday 4th, Friday 6th or Saturday 5th day of the waxing moon', name: 'Dewasa Ngelayang', good: true, purposes: ['planting', 'building'],
    summary: 'Good for planting, building a house and making boats (jukung).',
    test: lunar({ Redite: [1, 8], Anggara: [7], Buda: [2], Wraspati: [4], Sukra: [6], Saniscara: [5] }) },
  { slug: 'siwa-sampurna', when: 'Thursday on the 4th, 5th or 10th day of the waxing moon', name: 'Siwa Sampurna', good: true, purposes: ['ceremony'],
    summary: 'Good for beginning a ceremony or a series of rites.',
    test: lunar({ Wraspati: [4, 5, 10] }) },
  { slug: 'dewasa-mentas', when: 'Thursday on the 5th day of the waxing moon', name: 'Dewasa Mentas', good: true, purposes: ['business'],
    summary: 'Good for general work and business; what is started tends to come through.',
    test: lunar({ Wraspati: [5] }) },
  { slug: 'upadana-amerta', when: 'Sunday on the 1st, 6th or 10th day of the waxing moon', name: 'Upadana Amerta', good: true, purposes: ['business'],
    summary: 'Good for business and new ventures.',
    test: lunar({ Redite: [1, 6, 10] }) },
  { slug: 'amerta-buana', when: 'Sunday, Monday or Tuesday on a full moon', name: 'Amerta Buana', good: true, purposes: ['ceremony'],
    summary: 'A full-moon day that is good for any yadnya ceremony.',
    test: (c) => c.purnama && ['Redite', 'Soma', 'Anggara'].includes(c.sapta) },
  { slug: 'dina-mandi', when: 'Thursday 2nd, Friday 14th or Saturday 3rd day of the waxing moon, and Tuesday on a full moon', name: 'Dina Mandi', good: true, purposes: ['spiritual'],
    summary: 'Good for purification rites and for blessing protective objects.',
    test: any(lunar({ Wraspati: [2], Sukra: [14], Saniscara: [3] }), (c) => c.purnama && c.sapta === 'Anggara') },
  { slug: 'amerta-yoga', when: 'Monday in wuku Landep, Krulut, Ugu or Dukut; Thursday 4th or Saturday 5th day of the waxing moon; the 5th day of Sasih Kedasa and the 1st of Sasih Sadha', name: 'Amerta Yoga', good: true, purposes: ['building', 'business'],
    summary: 'Good for building and for starting work that should earn a living.',
    test: any(wuku({ Soma: ['Ugu', 'Dukut', 'Landep', 'Krulut'] }), lunar({ Wraspati: [4], Saniscara: [5] }),
      (c) => c.phase === 'penanggal' && ((c.sasih === 'Kedasa' && c.days.includes(5)) || (c.sasih === 'Sadha' && c.days.includes(1)))) },
  { slug: 'tutur-mandi', when: 'Thursday in wuku Ukir, Julungwangi, Pujut, Medangkungan or Matal, and Sunday in wuku Ugu', name: 'Tutur Mandi', good: true, purposes: ['learning', 'spiritual'],
    summary: 'Good for teaching, giving advice and beginning spiritual study.',
    test: wuku({ Wraspati: ['Ukir', 'Julungwangi', 'Pujut', 'Medangkungan', 'Matal'], Redite: ['Ugu'] }) },

  // Days to avoid
  { slug: 'pati-paten', when: 'Friday on the 10th day of the waxing or waning moon, and Friday on a new moon', name: 'Pati Paten', good: false, purposes: [], avoid: ['ceremony', 'business', 'building'],
    summary: 'Considered unlucky for new undertakings.',
    test: any(lunar({ Sukra: [10] }, 'both'), (c) => c.sapta === 'Sukra' && c.tilem) },
  { slug: 'prangewa', when: 'Tuesday on the 1st day of the waxing moon', name: 'Prangewa', good: false, purposes: [], avoid: ['meeting'],
    summary: 'Not good for meetings: disagreements are likely.',
    test: lunar({ Anggara: [1] }) },
  { slug: 'sarik-agung', when: 'Wednesday in wuku Kulantir, Dungulan, Merakih or Bala', name: 'Sarik Agung', good: false, purposes: [], avoid: ['building'],
    summary: 'Not good for starting construction.',
    test: wuku({ Buda: ['Bala', 'Kulantir', 'Dungulan', 'Merakih'] }) },
]

/** Dewasa names stay Balinese; what they are for and when they fall come back in the page's language. */
export const ALL_DEWASA: Dewasa[] = RULES.map(({ test, ...d }) => localizedItem(`dewasa.${d.slug}`, d, ['summary', 'when']))
const DEWASA_BY_SLUG = new Map(ALL_DEWASA.map((d) => [d.slug, d]))

export const PURPOSE_LABEL: Record<Purpose, string> = localizedRecord('dewasa.purpose', {
  ceremony: 'Ceremonies', temple: 'Shrines and temples', building: 'Building', business: 'Business',
  planting: 'Planting', learning: 'Learning and teaching', spiritual: 'Meditation and purification', meeting: 'Meetings and appointments', travel: 'Travel',
})

/** Dewasa for a date. `known` is false outside the published moon table (lunar rules can't be checked). */
export function dewasaFor(iso: string): { known: boolean; good: Dewasa[]; bad: Dewasa[] } {
  const ld = lunarDay(iso)
  if (!ld) return { known: false, good: [], bad: [] }
  const w = wewaran(iso)
  const c: Ctx = { sapta: w.saptawara, panca: w.pancawara, wuku: w.wuku, phase: ld.phase, days: ld.days, purnama: ld.purnama, tilem: ld.tilem, sasih: sasihOf(iso)?.sasih ?? null }
  const hits = RULES.filter((r) => r.test(c)).map((r) => DEWASA_BY_SLUG.get(r.slug)!)
  return { known: true, good: hits.filter((d) => d.good), bad: hits.filter((d) => !d.good) }
}

/** Upcoming days (from `from`, inclusive) with good dewasa, optionally for one purpose, skipping days that also carry a dewasa to avoid for it. */
export function goodDays(from: string, days: number, purpose?: Purpose) {
  const out: { date: string; good: Dewasa[]; bad: Dewasa[] }[] = []
  const start = Date.parse(`${from}T00:00:00Z`)
  for (let i = 0; i < days; i++) {
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10)
    const r = dewasaFor(date)
    if (!r.known) continue
    const good = purpose ? r.good.filter((d) => d.purposes.includes(purpose)) : r.good
    if (!good.length) continue
    if (purpose && r.bad.some((d) => d.avoid?.includes(purpose))) continue
    out.push({ date, good, bad: r.bad })
  }
  return out
}
