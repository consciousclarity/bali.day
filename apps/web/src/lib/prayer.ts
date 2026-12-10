/**
 * Muslim prayer times for Bali, calculated with the method of Indonesia's Ministry of Religious
 * Affairs (Kemenag): Subuh at a solar depression of 20°, Isya at 18°, Asar when a shadow equals its
 * object plus the noon shadow (Shafi'i), Maghrib at sunset, and the Kemenag safety margin (ihtiyat)
 * of +2 minutes (Dzuhur +3, Terbit −2). Imsak is 10 minutes before Subuh.
 *
 * Checked against Kemenag's published schedules for Kota Denpasar, Kab. Buleleng and
 * Kab. Karangasem (December 2026 and June 2027): every time within one minute.
 */

import { localizedRecord } from './i18n'

export type PrayerTown = { slug: string; name: string; regency: string; lat: number; lng: number }

/** The capital of each regency and the city of Denpasar, as in Kemenag's schedules. */
export const PRAYER_TOWNS: PrayerTown[] = [
  { slug: 'denpasar', name: 'Denpasar', regency: 'Kota Denpasar', lat: -8.65, lng: 115.2167 },
  { slug: 'badung', name: 'Mangupura (Badung)', regency: 'Kab. Badung', lat: -8.5806, lng: 115.1767 },
  { slug: 'gianyar', name: 'Gianyar', regency: 'Kab. Gianyar', lat: -8.5375, lng: 115.3256 },
  { slug: 'tabanan', name: 'Tabanan', regency: 'Kab. Tabanan', lat: -8.5375, lng: 115.1247 },
  { slug: 'bangli', name: 'Bangli', regency: 'Kab. Bangli', lat: -8.4547, lng: 115.3549 },
  { slug: 'klungkung', name: 'Semarapura (Klungkung)', regency: 'Kab. Klungkung', lat: -8.535, lng: 115.4036 },
  { slug: 'karangasem', name: 'Amlapura (Karangasem)', regency: 'Kab. Karangasem', lat: -8.45, lng: 115.6167 },
  { slug: 'buleleng', name: 'Singaraja (Buleleng)', regency: 'Kab. Buleleng', lat: -8.1167, lng: 115.0833 },
  { slug: 'jembrana', name: 'Negara (Jembrana)', regency: 'Kab. Jembrana', lat: -8.3539, lng: 114.6216 },
]

export type PrayerTimes = { imsak: string; subuh: string; terbit: string; dhuha: string; dzuhur: string; ashar: string; maghrib: string; isya: string }
export const PRAYER_ORDER = ['imsak', 'subuh', 'terbit', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const
export const PRAYER_LABEL: Record<(typeof PRAYER_ORDER)[number], string> = localizedRecord('prayer.name', {
  imsak: 'Imsak', subuh: 'Subuh', terbit: 'Sunrise', dhuha: 'Dhuha', dzuhur: 'Dzuhur', ashar: 'Ashar', maghrib: 'Maghrib', isya: 'Isya',
})

const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

function julian(y: number, m: number, d: number) {
  if (m <= 2) { y -= 1; m += 12 }
  const a = Math.floor(y / 100)
  const b = 2 - a + Math.floor(a / 4)
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5
}

/** Sun declination (degrees) and equation of time (hours) for a Julian day. */
function sun(jd: number) {
  const D = jd - 2451545
  const g = (357.529 + 0.98560028 * D) % 360
  const q = (280.459 + 0.98564736 * D) % 360
  const L = (q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g))) % 360
  const e = 23.439 - 0.00000036 * D
  const ra = (((deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15) % 24) + 24) % 24
  const decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))))
  const eqt = ((q / 15 - ra + 12) % 24 + 24) % 24 - 12
  return { decl, eqt }
}

/** Prayer times for a date (YYYY-MM-DD) in WITA (UTC+8). */
export function prayerTimes(iso: string, town: PrayerTown = PRAYER_TOWNS[0]): PrayerTimes {
  const [y, m, d] = iso.split('-').map(Number)
  const jd = julian(y, m, d) - town.lng / (15 * 24)
  const noon = (t: number) => (12 - sun(jd + t / 24).eqt + 24) % 24
  const at = (angle: number, t: number, after: boolean) => {
    const { decl } = sun(jd + t / 24)
    const c = (-Math.sin(rad(angle)) - Math.sin(rad(town.lat)) * Math.sin(rad(decl))) / (Math.cos(rad(town.lat)) * Math.cos(rad(decl)))
    const h = deg(Math.acos(Math.max(-1, Math.min(1, c)))) / 15
    return noon(t) + (after ? h : -h)
  }
  const asr = (t: number) => {
    const { decl } = sun(jd + t / 24)
    return at(-deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(town.lat - decl)))))), t, true)
  }
  let t = { fajr: 5, sunrise: 6, dhuha: 6.5, dhuhr: 12, asr: 13, sunset: 18, isha: 18 }
  for (let i = 0; i < 2; i++) {
    t = {
      fajr: at(20, t.fajr, false), sunrise: at(0.833, t.sunrise, false), dhuha: at(-4.5, t.dhuha, false),
      dhuhr: noon(t.dhuhr), asr: asr(t.asr), sunset: at(0.833, t.sunset, true), isha: at(18, t.isha, true),
    }
  }
  const local = (h: number) => h + 8 - town.lng / 15
  // Round as Kemenag does: up after adding the margin, down for sunrise.
  const fmt = (h: number, add: number) => {
    const x = local(h) * 60 + add
    const min = add >= 0 ? Math.ceil(x - 1e-9) : Math.floor(x + 1e-9)
    return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
  }
  const subuh = fmt(t.fajr, 2)
  const [sh, sm] = subuh.split(':').map(Number)
  const imsakMin = sh * 60 + sm - 10
  return {
    imsak: `${String(Math.floor(imsakMin / 60)).padStart(2, '0')}:${String(imsakMin % 60).padStart(2, '0')}`,
    subuh,
    terbit: fmt(t.sunrise, -2),
    dhuha: fmt(t.dhuha, 2),
    dzuhur: fmt(t.dhuhr, 3),
    ashar: fmt(t.asr, 2),
    maghrib: fmt(t.sunset, 2),
    isya: fmt(t.isha, 2),
  }
}

export const prayerTown = (slug?: string | null) => PRAYER_TOWNS.find((t) => t.slug === slug) ?? PRAYER_TOWNS[0]
