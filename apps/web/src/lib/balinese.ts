/**
 * Balinese pawukon calendar (210-day cycle) and the holy days that follow from it.
 *
 * Every day has a wuku (30 seven-day weeks), a saptawara (7-day weekday), a pancawara (5-day market week)
 * and a triwara (3-day week). Holy days are fixed combinations of these, so they can be computed exactly.
 *
 * Anchor: Sunday 1 November 2026 is Redite Paing Sinta, day 1 of the cycle (Banyu Pinaruh).
 * Checked against published dates: Galungan 17 Jun 2026, 13 Jan 2027 and 11 Aug 2027;
 * Kuningan 23 Jan 2027; Saraswati 29 May 2027; Pagerwesi 2 Jun 2027.
 *
 * Lunar dates (Purnama, Tilem, Nyepi) are not computed here: they follow the Saka calendar and are
 * entered as events in the CMS from official announcements instead.
 */

export const WUKU = [
  'Sinta', 'Landep', 'Ukir', 'Kulantir', 'Tolu', 'Gumbreg', 'Wariga', 'Warigadean', 'Julungwangi', 'Sungsang',
  'Dungulan', 'Kuningan', 'Langkir', 'Medangsia', 'Pujut', 'Pahang', 'Krulut', 'Merakih', 'Tambir', 'Medangkungan',
  'Matal', 'Uye', 'Menail', 'Prangbakat', 'Bala', 'Ugu', 'Wayang', 'Klawu', 'Dukut', 'Watugunung',
] as const
export const SAPTAWARA = ['Redite', 'Soma', 'Anggara', 'Buda', 'Wraspati', 'Sukra', 'Saniscara'] as const
export const PANCAWARA = ['Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon'] as const
export const TRIWARA = ['Pasah', 'Beteng', 'Kajeng'] as const

const ANCHOR_UTC = Date.UTC(2026, 10, 1) // 2026-11-01, Redite Paing Sinta
const DAY = 86_400_000

export type Pawukon = {
  /** 0–209 */
  day: number
  wuku: (typeof WUKU)[number]
  /** 1–30 */
  wukuNumber: number
  saptawara: (typeof SAPTAWARA)[number]
  pancawara: (typeof PANCAWARA)[number]
  triwara: (typeof TRIWARA)[number]
}

/** Pawukon for a calendar date (year, month 1–12, day). */
export function pawukon(year: number, month: number, date: number): Pawukon {
  const diff = Math.round((Date.UTC(year, month - 1, date) - ANCHOR_UTC) / DAY)
  const day = ((diff % 210) + 210) % 210
  return {
    day,
    wuku: WUKU[Math.floor(day / 7)],
    wukuNumber: Math.floor(day / 7) + 1,
    saptawara: SAPTAWARA[day % 7],
    pancawara: PANCAWARA[(day + 1) % 5],
    triwara: TRIWARA[day % 3],
  }
}

export type HolyDay = {
  slug: string
  name: string
  /** One sentence, written for visitors. */
  summary: string
  /** Major days affect traffic, opening hours and temple access. */
  major: boolean
}

const d = (wuku: number, saptawara: number) => (wuku - 1) * 7 + saptawara

/** Holy days by pawukon day (0–209). */
const HOLY_DAYS: Record<number, HolyDay> = {
  [d(1, 0)]: { slug: 'banyu-pinaruh', name: 'Banyu Pinaruh', summary: 'The morning after Saraswati, Balinese bathe in the sea or at springs to purify themselves.', major: false },
  [d(1, 1)]: { slug: 'soma-ribek', name: 'Soma Ribek', summary: 'Day of thanks for rice and food; rice is left untouched in the granary.', major: false },
  [d(1, 2)]: { slug: 'sabuh-mas', name: 'Sabuh Mas', summary: 'Offerings for wealth, jewellery and valuables.', major: false },
  [d(1, 3)]: { slug: 'pagerwesi', name: 'Pagerwesi', summary: 'Day of spiritual strength; temple ceremonies across Bali, especially in the north (Buleleng).', major: true },
  [d(2, 6)]: { slug: 'tumpek-landep', name: 'Tumpek Landep', summary: 'Blessing of metal objects: krises, tools, and today cars and motorbikes decorated with offerings.', major: false },
  [d(7, 6)]: { slug: 'tumpek-wariga', name: 'Tumpek Wariga (Tumpek Uduh)', summary: 'Blessing of trees and plants, 25 days before Galungan, asking for a good harvest.', major: false },
  [d(10, 4)]: { slug: 'sugihan-jawa', name: 'Sugihan Jawa', summary: 'Purification of temples and family shrines ahead of Galungan.', major: false },
  [d(10, 5)]: { slug: 'sugihan-bali', name: 'Sugihan Bali', summary: 'Personal purification ahead of Galungan.', major: false },
  [d(11, 0)]: { slug: 'penyekeban', name: 'Penyekeban', summary: 'Galungan preparations begin; bananas are ripened for offerings.', major: false },
  [d(11, 2)]: { slug: 'penampahan-galungan', name: 'Penampahan Galungan', summary: 'Eve of Galungan: pigs are slaughtered for the feast and tall penjor poles go up along every road.', major: true },
  [d(11, 3)]: { slug: 'galungan', name: 'Galungan', summary: 'The victory of dharma over adharma; ancestral spirits return home. Families pray at temples in white and festive dress. A public holiday in Bali.', major: true },
  [d(11, 4)]: { slug: 'umanis-galungan', name: 'Umanis Galungan', summary: 'The day after Galungan: family visits and outings; beaches and attractions are busy with locals.', major: true },
  [d(12, 5)]: { slug: 'penampahan-kuningan', name: 'Penampahan Kuningan', summary: 'Preparations for Kuningan.', major: false },
  [d(12, 6)]: { slug: 'kuningan', name: 'Kuningan', summary: 'Ten days after Galungan the ancestors return to heaven. Yellow rice offerings; ceremonies end by midday. A public holiday in Bali.', major: true },
  [d(17, 6)]: { slug: 'tumpek-krulut', name: 'Tumpek Krulut', summary: 'Blessing of gamelan and musical instruments; a day dedicated to art and love.', major: false },
  [d(22, 6)]: { slug: 'tumpek-kandang', name: 'Tumpek Kandang', summary: 'Blessing of animals and livestock; cows and pigs are decorated with offerings.', major: false },
  [d(27, 6)]: { slug: 'tumpek-wayang', name: 'Tumpek Wayang', summary: 'Blessing of wayang shadow puppets and performing arts; purification ceremonies for children born in the wuku Wayang.', major: false },
  [d(30, 6)]: { slug: 'saraswati', name: 'Saraswati', summary: 'Day of the goddess of knowledge: books and schools receive offerings; students pray at temples in the morning.', major: true },
}

const KAJENG_KLIWON: HolyDay = {
  slug: 'kajeng-kliwon',
  name: 'Kajeng Kliwon',
  summary: 'Every 15 days: small offerings at gates and crossroads to keep negative forces at bay.',
  major: false,
}

/** Holy days falling on a calendar date (empty when none). */
export function holyDays(year: number, month: number, date: number): HolyDay[] {
  const p = pawukon(year, month, date)
  const out: HolyDay[] = []
  if (HOLY_DAYS[p.day]) out.push(HOLY_DAYS[p.day])
  if (p.triwara === 'Kajeng' && p.pancawara === 'Kliwon') out.push(KAJENG_KLIWON)
  return out
}

/** All holy days, for reference pages. */
export const ALL_HOLY_DAYS: HolyDay[] = [...Object.values(HOLY_DAYS), KAJENG_KLIWON]
