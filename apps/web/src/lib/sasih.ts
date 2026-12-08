import { MOON_DAYS } from './lunar'

const DAY = 86_400_000
const keyMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

/* ---------- Saka month (sasih) from the published moon table ---------- */

export type SasihInfo = {
  sasih: string
  /** waxing = penanggal, waning = pangelong; purnama/tilem on the day itself. */
  phase: 'waxing' | 'waning' | 'purnama' | 'tilem' | null
  next: { kind: 'purnama' | 'tilem'; date: string; inDays: number } | null
} | null

/**
 * The sasih runs from the day after one Tilem to the next Tilem and takes that Tilem's name.
 * The lunar day number itself is in wariga.ts (lunarDay).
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

