/**
 * Otonan (Balinese) and weton (Javanese) birthdays.
 *
 * An otonan is the day a person's birth combination comes round again in the 210-day pawukon:
 * same saptawara, pancawara and wuku. Families hold a small ceremony on it, most importantly the
 * first one, when a baby is 210 days old.
 * A weton is the Javanese birth day: the 7-day weekday with the 5-day market day (pasaran),
 * which repeats every 35 days. The pasaran are the Balinese pancawara under Javanese names.
 * Checked: 17 August 1945 is Jumat Legi; 6 June 1901 is Kamis Pon.
 */
import { pawukon, type Pawukon } from './balinese'
import { URIP_PANCA, URIP_SAPTA } from './wariga'

const DAY = 86_400_000
const toMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export const JAVANESE_DAY = { Redite: 'Minggu', Soma: 'Senin', Anggara: 'Selasa', Buda: 'Rabu', Wraspati: 'Kamis', Sukra: 'Jumat', Saniscara: 'Sabtu' } as const
export const PASARAN = { Umanis: 'Legi', Paing: 'Pahing', Pon: 'Pon', Wage: 'Wage', Kliwon: 'Kliwon' } as const

/** The next `n` dates from `from` (inclusive) that are `cycle` days after `birth`. */
function nextInCycle(birth: string, from: string, cycle: number, n: number): string[] {
  const b = toMs(birth)
  const f = toMs(from)
  const k = Math.max(1, Math.ceil((f - b) / (cycle * DAY)))
  return Array.from({ length: n }, (_, i) => toIso(b + (k + i) * cycle * DAY))
}

export type Otonan = {
  birth: string
  pawukon: Pawukon
  /** Urip (neptu) of the birth day: saptawara + pancawara. */
  urip: number
  javanese: { day: string; pasaran: string }
  nextOtonan: string[]
  nextWeton: string[]
  /** The baby's first otonan, 210 days after birth, when it is still ahead. */
  firstOtonan?: string
}

export function otonan(birth: string, today: string): Otonan {
  const [y, m, d] = birth.split('-').map(Number)
  const p = pawukon(y, m, d)
  const first = toIso(toMs(birth) + 210 * DAY)
  return {
    birth,
    pawukon: p,
    urip: URIP_SAPTA[p.saptawara] + URIP_PANCA[p.pancawara],
    javanese: { day: JAVANESE_DAY[p.saptawara], pasaran: PASARAN[p.pancawara] },
    nextOtonan: nextInCycle(birth, today, 210, 3),
    nextWeton: nextInCycle(birth, today, 35, 3),
    firstOtonan: first >= today ? first : undefined,
  }
}
