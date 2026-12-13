/**
 * Today's conditions in Bali from official Indonesian sources, cached on the server:
 * - Weather forecasts: BMKG open data (api.bmkg.go.id/publik/prakiraan-cuaca), by village code.
 * - Weather warnings: BMKG nowcast feed (bmkg.go.id/alerts/nowcast), items for Bali only.
 * - Earthquakes felt in Bali: BMKG (data.bmkg.go.id/DataMKG/TEWS/gempadirasakan.json).
 * - Volcano alert levels for Agung and Batur: MAGMA Indonesia (PVMBG), magma.esdm.go.id.
 * - Air quality and UV for Denpasar: model estimates (Copernicus CAMS) through Open-Meteo, since
 *   no official station data is published as open data for Bali. Labelled as estimates on the page.
 * Every fetch has a short timeout and the page simply leaves a part out when a source is down.
 */

import { currentLocale } from './i18n'

const TIMEOUT = 6000

async function get(url: string, as: 'json' | 'text'): Promise<any | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT), headers: { 'user-agent': 'bali.day (+https://bali.day)' } })
    if (!res.ok) return null
    return as === 'json' ? await res.json() : await res.text()
  } catch {
    return null
  }
}

const cache = new Map<string, { at: number; value: unknown }>()
async function cached<T>(key: string, ttlMs: number, load: () => Promise<T | null>): Promise<T | null> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T | null
  const value = await load()
  // Keep the last good value when a source fails.
  if (value === null && hit) return hit.value as T | null
  cache.set(key, { at: Date.now(), value })
  return value
}

/* ---------- Weather ---------- */

export const WEATHER_PLACES = [
  { name: 'Denpasar', slug: 'denpasar-city', code: '51.71.01.1006', lat: -8.6500, lng: 115.2167 },
  { name: 'Kuta', slug: 'kuta', code: '51.03.01.1002', lat: -8.7185, lng: 115.1686 },
  { name: 'Canggu', slug: 'canggu-berawa', code: '51.03.06.2005', lat: -8.6478, lng: 115.1385 },
  { name: 'Uluwatu', slug: 'uluwatu', code: '51.03.05.2001', lat: -8.8291, lng: 115.0849 },
  { name: 'Ubud', slug: 'ubud', code: '51.04.05.1005', lat: -8.5069, lng: 115.2625 },
  { name: 'Kintamani', slug: 'kintamani', code: '51.06.04.2029', lat: -8.2414, lng: 115.3688 },
  { name: 'Amed', slug: 'amed', code: '51.07.05.2003', lat: -8.3346, lng: 115.6475 },
  { name: 'Lovina', slug: 'lovina', code: '51.08.06.2001', lat: -8.1520, lng: 115.0253 },
  { name: 'Nusa Penida', slug: 'nusa-penida', code: '51.05.01.2010', lat: -8.7278, lng: 115.5444 },
] as const

export type Forecast = { place: string; slug: string; lat: number; lng: number; desc: string; descId: string; icon: string; temp: number; tMin: number; tMax: number; rain: number; at: string }

/** The forecast slot closest to now, and the day's temperature range and rain (mm). */
export async function weather(now = new Date()): Promise<Forecast[]> {
  const out = await Promise.all(WEATHER_PLACES.map((p) => cached<Forecast>(`wx:${p.code}`, 30 * 60_000, async () => {
    const d = await get(`https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${p.code}`, 'json')
    const slots: any[] = d?.data?.[0]?.cuaca?.flat?.() ?? []
    if (!slots.length) return null
    const nowMs = now.getTime()
    const ms = (s: any) => Date.parse(`${s.utc_datetime.replace(' ', 'T')}Z`)
    const current = slots.reduce((a, b) => (Math.abs(ms(b) - nowMs) < Math.abs(ms(a) - nowMs) ? b : a))
    const day = current.local_datetime.slice(0, 10)
    const sameDay = slots.filter((s) => s.local_datetime.startsWith(day))
    return {
      place: p.name,
      slug: p.slug,
      lat: p.lat,
      lng: p.lng,
      desc: current.weather_desc_en,
      descId: current.weather_desc,
      icon: current.image,
      temp: current.t,
      tMin: Math.min(...sameDay.map((s) => s.t)),
      tMax: Math.max(...sameDay.map((s) => s.t)),
      rain: Math.round(sameDay.reduce((n, s) => n + (Number(s.tp) || 0), 0) * 10) / 10,
      at: current.local_datetime,
    }
  })))
  return out.filter((f): f is Forecast => f !== null)
}

/* ---------- Warnings ---------- */

export type Warning = { title: string; text: string; url: string; published: string }

export async function warnings(now = new Date()): Promise<Warning[]> {
  return (await cached('warnings', 10 * 60_000, async () => {
    const xml: string | null = await get('https://www.bmkg.go.id/alerts/nowcast/id', 'text')
    if (!xml) return null
    const tag = (s: string, n: string) => (s.match(new RegExp(`<${n}>([\\s\\S]*?)</${n}>`))?.[1] ?? '').trim()
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
      .map((m) => ({ title: tag(m[1], 'title'), text: tag(m[1], 'description').replace(/\s+/g, ' '), url: tag(m[1], 'link'), published: tag(m[1], 'pubDate') }))
      .filter((w) => /\bBali\b/.test(w.title))
  }) ?? []).filter((w) => !w.published || now.getTime() - Date.parse(w.published) < 12 * 3_600_000)
}

/* ---------- Earthquakes ---------- */

export type Quake = { when: string; magnitude: string; depth: string; area: string; felt: string; shakemap?: string; lat?: number; lng?: number }
const BALI_PLACES = /\b(Bali|Denpasar|Badung|Gianyar|Tabanan|Bangli|Klungkung|Karangasem|Buleleng|Jembrana|Kuta|Singaraja|Negara|Amlapura|Nusa Penida)\b/i

function parseCoords(raw?: string): { lat: number; lng: number } | undefined {
  if (!raw) return undefined
  const [a, b] = raw.split(',').map((s) => Number(s.trim()))
  return Number.isFinite(a) && Number.isFinite(b) ? { lat: a, lng: b } : undefined
}

/** Earthquakes BMKG reports as felt in Bali in the last seven days. */
export async function feltQuakes(now = new Date()): Promise<Quake[]> {
  return (await cached('quakes', 10 * 60_000, async () => {
    const d = await get('https://data.bmkg.go.id/DataMKG/TEWS/gempadirasakan.json', 'json')
    const list: any[] = d?.Infogempa?.gempa ?? null
    if (!list) return null
    return list
      .filter((g) => BALI_PLACES.test(g.Dirasakan ?? ''))
      .map((g) => {
        const coords = parseCoords(g.Coordinates)
        return { when: g.DateTime, magnitude: g.Magnitude, depth: g.Kedalaman, area: g.Wilayah, felt: g.Dirasakan, ...coords }
      })
  }) ?? []).filter((q) => now.getTime() - Date.parse(q.when) < 7 * 86_400_000)
}

/** BMKG describes the epicentre in Indonesian ("Pusat gempa berada di laut 89 km timur laut Bangkalan"); English for other pages. */
const ARAH: [RegExp, string][] = [[/timur laut/g, 'northeast'], [/barat laut/g, 'northwest'], [/tenggara/g, 'southeast'], [/barat daya/g, 'southwest'], [/utara/g, 'north'], [/selatan/g, 'south'], [/timur/g, 'east'], [/barat/g, 'west']]
export function quakeArea(area: string): string {
  if (currentLocale() === 'id') return area
  let s = area.replace(/^Pusat gempa berada di laut\s*/i, 'Epicentre at sea, ').replace(/^Pusat gempa berada di darat\s*/i, 'Epicentre on land, ')
  for (const [re, en] of ARAH) s = s.replace(re, en)
  return s.replace(/\b(northeast|northwest|southeast|southwest|north|south|east|west) /, '$1 of ')
}

/* ---------- Volcanoes ---------- */

export type Volcano = { name: 'Agung' | 'Batur'; level: 1 | 2 | 3 | 4 }
export const LEVEL_NAME = { 1: 'Normal', 2: 'Waspada', 3: 'Siaga', 4: 'Awas' } as const
export const VOLCANO_COORDS: Record<Volcano['name'], { lat: number; lng: number }> = {
  Agung: { lat: -8.3433, lng: 115.5071 },
  Batur: { lat: -8.2419, lng: 115.3753 },
}

/** Current PVMBG alert level for Bali's two active volcanoes, read from MAGMA's level page. */
export async function volcanoes(): Promise<Volcano[]> {
  return (await cached('volcanoes', 60 * 60_000, async () => {
    const html: string | null = await get('https://magma.esdm.go.id/v1/gunung-api/tingkat-aktivitas', 'text')
    if (!html) return null
    const heads = [...html.matchAll(/Level (IV|III|II|I) \((Awas|Siaga|Waspada|Normal)\)/g)].map((m) => ({ at: m.index ?? 0, level: ({ I: 1, II: 2, III: 3, IV: 4 } as const)[m[1] as 'I' | 'II' | 'III' | 'IV'] }))
    if (!heads.length) return null
    const out: Volcano[] = []
    for (const name of ['Agung', 'Batur'] as const) {
      const at = html.search(new RegExp(`${name}\\s*-\\s*Bali`))
      const h = heads.filter((x) => x.at < at).at(-1)
      if (at > 0 && h) out.push({ name, level: h.level })
    }
    return out.length ? out : null
  })) ?? []
}

/* ---------- Air quality and UV ---------- */

export type Air = { aqi: number; pm25: number; uvMax: number; at: string }
export type AqiBand = 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'very-unhealthy' | 'hazardous'
export type UvBand = 'low' | 'moderate' | 'high' | 'very-high' | 'extreme'

/** US AQI bands (EPA). */
export const aqiBand = (aqi: number): AqiBand =>
  aqi <= 50 ? 'good' : aqi <= 100 ? 'moderate' : aqi <= 150 ? 'sensitive' : aqi <= 200 ? 'unhealthy' : aqi <= 300 ? 'very-unhealthy' : 'hazardous'
/** WHO UV index bands. */
export const uvBand = (uv: number): UvBand => (uv < 3 ? 'low' : uv < 6 ? 'moderate' : uv < 8 ? 'high' : uv < 11 ? 'very-high' : 'extreme')

/** Denpasar: current US AQI and PM2.5, and today's maximum UV index. */
export async function air(): Promise<Air | null> {
  return cached<Air>('air:denpasar', 60 * 60_000, async () => {
    const [aq, uv] = await Promise.all([
      get('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=-8.65&longitude=115.22&current=us_aqi,pm2_5&timezone=Asia%2FMakassar', 'json'),
      get('https://api.open-meteo.com/v1/forecast?latitude=-8.65&longitude=115.22&daily=uv_index_max&timezone=Asia%2FMakassar&forecast_days=1', 'json'),
    ])
    const aqi = aq?.current?.us_aqi
    const uvMax = uv?.daily?.uv_index_max?.[0]
    if (typeof aqi !== 'number' || typeof uvMax !== 'number') return null
    return { aqi: Math.round(aqi), pm25: Math.round((aq.current.pm2_5 ?? 0) * 10) / 10, uvMax: Math.round(uvMax), at: aq.current.time }
  })
}

export type Conditions = { weather: Forecast[]; warnings: Warning[]; quakes: Quake[]; volcanoes: Volcano[]; air: Air | null }
export async function conditions(): Promise<Conditions> {
  const [w, a, q, v, ai] = await Promise.all([weather(), warnings(), feltQuakes(), volcanoes(), air()])
  return { weather: w, warnings: a, quakes: q, volcanoes: v, air: ai }
}
