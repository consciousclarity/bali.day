/**
 * Wariga: the lunar day (penanggal / pangelong) and the other day-cycles that dewasa ayu are built from.
 *
 * Penanggal (waxing) counts the days after Tilem, 1 to 15 (Purnama). Pangelong (waning) counts the days
 * after Purnama, 1 to 15 (Tilem). Under the current Pengalantaka Eka Sungsang ka Paing (1979 to 2079)
 * one day in every 63 carries two lunar days (ngunaratri), so that half-month has 14 days.
 * The 2026 to 2027 ngunaratri fall on 14 Dec 2026 (Soma Kliwon Wariga) and every 63 days after it;
 * this matches every 14-day half-month in the published Purnama/Tilem table (lunar.ts), and published
 * day numbers (13 Dec 2026 penanggal 4, 15 Dec penanggal 7, 17 Feb 2027 penanggal 12).
 */
import { pawukon, SAPTAWARA } from './balinese'
import { MOON_DAYS } from './lunar'

const DAY = 86_400_000
const ms = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
const NGUNARATRI_ANCHOR = '2026-12-14'

export const isNgunaratri = (iso: string) => {
  const d = Math.round((ms(iso) - ms(NGUNARATRI_ANCHOR)) / DAY)
  return ((d % 63) + 63) % 63 === 0
}

export type LunarDay = {
  phase: 'penanggal' | 'pangelong'
  /** Lunar day numbers; two on a ngunaratri day (e.g. [5, 6]). 15 = Purnama (penanggal) or Tilem (pangelong). */
  days: number[]
  purnama: boolean
  tilem: boolean
}

const MOONS = Object.entries(MOON_DAYS).sort(([a], [b]) => a.localeCompare(b))

/** Lunar day for a date, or null outside the published moon table. */
export function lunarDay(iso: string): LunarDay | null {
  const nextIdx = MOONS.findIndex(([d]) => d >= iso)
  if (nextIdx <= 0) return null
  const [prevDate, prev] = MOONS[nextIdx - 1]
  const start = ms(prevDate)
  const i = Math.round((ms(iso) - start) / DAY) // 1-based day in this half-month
  let skip = 0
  let days = [i]
  for (let j = 1; j <= i; j++) {
    const d = new Date(start + j * DAY).toISOString().slice(0, 10)
    if (isNgunaratri(d)) {
      if (j === i) days = [i + skip, i + skip + 1]
      skip++
    }
  }
  if (days.length === 1) days = [i + skip]
  const phase = prev.kind === 'tilem' ? 'penanggal' : 'pangelong'
  return { phase, days, purnama: phase === 'penanggal' && days.includes(15), tilem: phase === 'pangelong' && days.includes(15) }
}

// Other wewaran. Sadwara and ingkel per the standard wariga formulas.
export const SADWARA = ['Tungleh', 'Aryang', 'Urukung', 'Paniron', 'Was', 'Maulu'] as const
export const INGKEL = ['Wong', 'Sato', 'Mina', 'Manuk', 'Taru', 'Buku'] as const
export const URIP_SAPTA = { Redite: 5, Soma: 4, Anggara: 3, Buda: 7, Wraspati: 8, Sukra: 6, Saniscara: 9 } as const
export const URIP_PANCA = { Umanis: 5, Paing: 9, Pon: 7, Wage: 4, Kliwon: 8 } as const

export function wewaran(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  const p = pawukon(y, m, d)
  return {
    ...p,
    sadwara: SADWARA[p.day % 6],
    ingkel: INGKEL[(p.wukuNumber - 1) % 6],
    urip: URIP_SAPTA[p.saptawara] + URIP_PANCA[p.pancawara],
    saptaIndex: SAPTAWARA.indexOf(p.saptawara),
  }
}
