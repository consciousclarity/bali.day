/**
 * Hijri (Islamic) dates as Indonesia counts them. Indonesia's Ministry of Religious Affairs (Kemenag)
 * starts some months a day later than the Umm al-Qura calendar, so we use Umm al-Qura and correct it
 * with the month starts Kemenag has published (its Hijri calendar and the national-holiday decree).
 * Ramadan, Syawal and Dzulhijjah are confirmed only by the government's sighting meeting (sidang isbat)
 * just before each month, so dates ahead are always estimates.
 */

export const HIJRI_MONTHS = [
  'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir',
  'Rajab', 'Syakban', 'Ramadan', 'Syawal', 'Dzulkaidah', 'Dzulhijjah',
] as const

/** Kemenag month starts, keyed "year-month". Sources: Kemenag Hijri calendar 1448 H and SKB 1205/3/2 of 2026. */
const KEMENAG_STARTS: Record<string, string> = {
  '1448-1': '2026-06-16', // 1 Muharram 1448, national holiday
  '1448-7': '2026-12-10', // Isra Mi'raj 27 Rajab = 5 Jan 2027
  '1448-8': '2027-01-09',
  '1448-9': '2027-02-08', // 1 Ramadan (estimate, confirmed by sidang isbat)
  '1448-10': '2027-03-10', // Idul Fitri, national holiday
  '1448-12': '2027-05-08', // Idul Adha 10 Dzulhijjah = 17 May 2027
  '1449-1': '2027-06-06', // Islamic New Year, national holiday
  '1449-3': '2027-08-04', // Maulid 12 Rabiul Awal = 15 Aug 2027
  '1449-7': '2027-11-30', // Isra Mi'raj 27 Rajab = 26 Dec 2027
}

const DAY = 86_400_000
const toMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const uqFormat = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' })

function umalqura(ms: number) {
  const parts = Object.fromEntries(uqFormat.formatToParts(new Date(ms)).map((p) => [p.type, p.value]))
  return { y: parseInt(parts.year, 10), m: parseInt(parts.month, 10), d: parseInt(parts.day, 10) }
}

/** Start (ms) of Hijri month y-m: Kemenag's when published, else Umm al-Qura's. */
function monthStart(y: number, m: number, near: number): number {
  const k = KEMENAG_STARTS[`${y}-${m}`]
  if (k) return toMs(k)
  // Walk from a nearby day to the Umm al-Qura first of that month.
  let ms = near
  for (let i = 0; i < 70; i++) {
    const u = umalqura(ms)
    if (u.y === y && u.m === m && u.d === 1) return ms
    ms += (u.y * 12 + u.m < y * 12 + m) ? DAY : -DAY
  }
  return near
}

const prev = (y: number, m: number) => (m === 1 ? [y - 1, 12] : [y, m - 1])
const next = (y: number, m: number) => (m === 12 ? [y + 1, 1] : [y, m + 1])

export type HijriDate = { year: number; month: number; day: number; monthName: (typeof HIJRI_MONTHS)[number] }

export function hijri(iso: string): HijriDate {
  const ms = toMs(iso)
  let { y, m } = umalqura(ms)
  const [ny, nm] = next(y, m)
  if (ms >= monthStart(ny, nm, ms + 20 * DAY)) [y, m] = [ny, nm]
  else if (ms < monthStart(y, m, ms)) [y, m] = prev(y, m)
  const day = Math.round((ms - monthStart(y, m, ms)) / DAY) + 1
  return { year: y, month: m, day, monthName: HIJRI_MONTHS[m - 1] }
}

export const hijriLabel = (h: HijriDate) => `${h.day} ${h.monthName} ${h.year} H`

/** Ramadan as currently expected. `confirmed` turns true once the sidang isbat has announced it. */
export const RAMADAN = {
  hijriYear: 1448,
  start: '2027-02-08',
  /** Idul Fitri per Kemenag's calendar; Muhammadiyah celebrates a day earlier, on 9 March 2027. */
  idulFitri: '2027-03-10',
  confirmed: false,
}

export const inRamadan = (iso: string) => iso >= RAMADAN.start && iso < RAMADAN.idulFitri
export const ramadanDay = (iso: string) => Math.round((toMs(iso) - toMs(RAMADAN.start)) / DAY) + 1
export { toIso as hijriIso }
