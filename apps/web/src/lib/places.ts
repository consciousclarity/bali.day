/**
 * Everyday places (beaches, markets, malls, playgrounds, parks, town squares, waterfalls).
 * Facts come from OpenStreetMap through the CMS "import-places" task; written guides from editors.
 * A place with a written body is a guide (indexed); without one it is a fact card (noindex).
 */
import { emptyList, list, safe, type Destination, type Media, type Translation } from './cms'
import { pawukon } from './balinese'
import { PUBLIC_HOLIDAYS } from './holidays'
import { currentLocale, intlLocale, t } from './i18n'
import { shortTitle } from './nav'

export type PlaceType = 'beach' | 'market' | 'mall' | 'playground' | 'park' | 'square' | 'waterfall'

export type Place = {
  id: number
  name: string
  slug: string
  type: PlaceType
  destination?: number | Destination | null
  area?: string | null
  address?: string | null
  geo?: { lat?: number | null; lng?: number | null } | null
  osmRef?: string | null
  wikidata?: string | null
  openingHours?: string | null
  website?: string | null
  marketDay?: string[] | null
  marketHours?: string | null
  facilities?: string[] | null
  goodFor?: string[] | null
  feeNote?: string | null
  safety?: string | null
  excerpt?: string | null
  body?: unknown
  heroImage?: Media | null
  lastChecked?: string | null
  sources?: { label: string; url?: string | null }[] | null
  seo?: { title?: string | null; description?: string | null } | null
  translation?: Translation
  updatedAt?: string
}

type TypeInfo = { path: string; one: string; many: string; title: string; intro: string }

/** URL segment, names and intro per type. Functions so the labels follow the page's language. */
export const TYPES: Record<PlaceType, () => TypeInfo> = {
  beach: () => ({
    path: 'beaches',
    one: t('places.type.beach', 'Beach'),
    many: t('places.type.beaches', 'Beaches'),
    title: t('places.beaches-title', 'Beaches in Bali'),
    intro: t('places.beaches-intro', 'Sand, surf and sunset spots around the island. Currents on the south and west coasts are strong: swim between the flags where there are lifeguards, and ask locally before you go in.'),
  }),
  market: () => ({
    path: 'markets',
    one: t('places.type.market', 'Market'),
    many: t('places.type.markets', 'Markets'),
    title: t('places.markets-title', 'Markets in Bali'),
    intro: t('places.markets-intro', 'Morning markets for produce and offerings, night markets for food. Many village markets follow the Balinese market week and are busiest on their own market day.'),
  }),
  mall: () => ({
    path: 'malls',
    one: t('places.type.mall', 'Mall'),
    many: t('places.type.malls', 'Malls'),
    title: t('places.malls-title', 'Malls and shopping centres in Bali'),
    intro: t('places.malls-intro', 'Air-conditioned shopping, supermarkets, cinemas and food courts. Everything closes for Nyepi, and hours can be shorter on major holy days.'),
  }),
  playground: () => ({
    path: 'playgrounds',
    one: t('places.type.playground', 'Playground'),
    many: t('places.type.playgrounds', 'Playgrounds'),
    title: t('places.playgrounds-title', 'Playgrounds in Bali'),
    intro: t('places.playgrounds-intro', 'Public and park playgrounds for children. Equipment and upkeep vary a lot, and midday sun makes metal slides hot: mornings and late afternoons are best.'),
  }),
  park: () => ({
    path: 'parks',
    one: t('places.type.park', 'Park'),
    many: t('places.type.parks', 'Parks'),
    title: t('places.parks-title', 'Parks and gardens in Bali'),
    intro: t('places.parks-intro', 'City parks, gardens and green spaces for a walk, a run or a picnic in the shade.'),
  }),
  square: () => ({
    path: 'town-squares',
    one: t('places.type.square', 'Town square'),
    many: t('places.type.squares', 'Town squares'),
    title: t('places.squares-title', 'Town squares (alun-alun) in Bali'),
    intro: t('places.squares-intro', 'The open fields at the heart of Balinese towns, usually facing the old palace. They host ceremonies, festivals, evening food stalls and, in some towns, car-free mornings at the weekend.'),
  }),
  waterfall: () => ({
    path: 'waterfalls',
    one: t('places.type.waterfall', 'Waterfall'),
    many: t('places.type.waterfalls', 'Waterfalls'),
    title: t('places.waterfalls-title', 'Waterfalls in Bali'),
    intro: t('places.waterfalls-intro', 'Jungle waterfalls in the hills. Paths and steps get slippery, and water levels rise fast after heavy rain: do not swim when the water is brown or the current is strong.'),
  }),
}

export const TYPE_ORDER: PlaceType[] = ['beach', 'market', 'square', 'waterfall', 'park', 'playground', 'mall']
export const typeFromPath = (path: string): PlaceType | undefined => TYPE_ORDER.find((k) => TYPES[k]().path === path)
export const placeHref = (p: Pick<Place, 'type' | 'slug'>) => `/places/${TYPES[p.type]().path}/${p.slug}/`
export const isGuide = (p: Place) => Boolean(p.body && JSON.stringify(p.body).includes('"text"'))

export const FACILITY_LABEL = (v: string): string =>
  ({
    parking: t('places.fac.parking', 'Parking'),
    toilets: t('places.fac.toilets', 'Toilets'),
    food: t('places.fac.food', 'Food and drinks'),
    shade: t('places.fac.shade', 'Shade'),
    lifeguard: t('places.fac.lifeguard', 'Lifeguards'),
    'prayer-room': t('places.fac.prayer-room', 'Prayer room'),
    wheelchair: t('places.fac.wheelchair', 'Wheelchair access'),
    showers: t('places.fac.showers', 'Showers'),
    atm: t('places.fac.atm', 'Cash machine'),
  })[v] ?? v

export const GOOD_FOR_LABEL = (v: string): string =>
  ({
    kids: t('places.good.kids', 'Children'),
    swimming: t('places.good.swimming', 'Swimming'),
    surfing: t('places.good.surfing', 'Surfing'),
    snorkelling: t('places.good.snorkelling', 'Snorkelling'),
    sunset: t('places.good.sunset', 'Sunset'),
    'local-life': t('places.good.local-life', 'Local life'),
  })[v] ?? v

/* ---------- loading ---------- */

const cache = new Map<string, { at: number; places: Place[]; dests: Map<number, Destination> }>()

/** All published places in the page's language, with their destinations. Cached for 10 minutes. */
export async function getPlaces(): Promise<{ places: Place[]; dests: Map<number, Destination> }> {
  const lang = currentLocale()
  const hit = cache.get(lang)
  if (hit && Date.now() - hit.at < 600_000) return hit
  const [places, dests] = await Promise.all([
    safe(list<Place>('places', { limit: 10000, depth: 0, sort: 'name', pagination: false }), emptyList<Place>()),
    safe(list<Destination>('destinations', { limit: 1000, depth: 0, pagination: false }), emptyList<Destination>()),
  ])
  const value = { at: Date.now(), places: places.docs, dests: new Map(dests.docs.map((d) => [d.id, d])) }
  if (places.docs.length) cache.set(lang, value)
  return value
}

export const destOf = (p: Place, dests: Map<number, Destination>): Destination | undefined =>
  typeof p.destination === 'object' && p.destination ? p.destination : typeof p.destination === 'number' ? dests.get(p.destination) : undefined

/** "Pererenan, Mengwi" or the bali.day destination name. */
export const whereOf = (p: Place, dests: Map<number, Destination>): string => {
  if (p.area) return p.area.split(',').slice(0, 2).map((s) => s.trim()).join(', ')
  const d = destOf(p, dests)
  return d ? shortTitle(d.title) : ''
}

/* ---------- geography ---------- */

export const pointOf = (p: Place) => (typeof p.geo?.lat === 'number' && typeof p.geo?.lng === 'number' ? { lat: p.geo.lat, lng: p.geo.lng } : null)

/** Distance in km between two points. */
export function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = Math.PI / 180
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

export const formatKm = (d: number) => (d < 1 ? `${Math.round(d * 10) * 100} m` : `${d < 10 ? d.toFixed(1) : Math.round(d)} km`)

export const directionsUrl = (p: Place) => {
  const pt = pointOf(p)
  return pt ? `https://www.google.com/maps/dir/?api=1&destination=${pt.lat},${pt.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.area ?? 'Bali'}`)}`
}

export const osmUrl = (p: Place) => (p.osmRef && /^(node|way|relation)\/\d+$/.test(p.osmRef) ? `https://www.openstreetmap.org/${p.osmRef}` : 'https://www.openstreetmap.org/copyright')

/* ---------- market days ---------- */

/** The market's own days in the Balinese week (without "daily"). Many markets now open every day
 *  but are still busiest on their old market day, so a market can have both. */
export const peakDays = (p: Place): string[] => (p.marketDay ?? []).filter((d) => d !== 'daily')
export const isDaily = (p: Place) => (p.marketDay ?? []).includes('daily')

/** True when the market holds its own market day on this date (busiest day, or its only day). */
export function isMarketDay(p: Place, iso: string): boolean {
  const days = peakDays(p)
  if (!days.length) return false
  const [y, m, d] = iso.split('-').map(Number)
  const pw = pawukon(y, m, d)
  return days.includes(pw.pancawara) || days.includes(pw.triwara)
}

/** Open on this date: true, false, or null when nothing is known. */
export function marketOn(p: Place, iso: string): boolean | null {
  if (!(p.marketDay ?? []).length) return null
  return isDaily(p) || isMarketDay(p, iso)
}

/** Markets whose own market day falls on this date. */
export const marketDayMarkets = (places: Place[], iso: string) => places.filter((p) => p.type === 'market' && isMarketDay(p, iso))

export const marketDayText = (p: Place): string => {
  const peak = peakDays(p)
  if (isDaily(p) && peak.length) return t('places.market-daily-peak', 'Every day, busiest on {days}', { days: peak.join(', ') })
  if (isDaily(p)) return t('places.market-daily', 'Every day')
  return peak.join(', ')
}

/** Next dates (YYYY-MM-DD) of the market's own market day, from `from` on. */
export function nextMarketDays(p: Place, from: string, n = 3): string[] {
  const out: string[] = []
  if (!peakDays(p).length) return out
  let ms = Date.parse(`${from}T00:00:00Z`)
  for (let i = 0; i < 60 && out.length < n; i++, ms += 86_400_000) {
    const iso = new Date(ms).toISOString().slice(0, 10)
    if (isMarketDay(p, iso)) out.push(iso)
  }
  return out
}

/* ---------- opening hours (OpenStreetMap format, common cases only) ---------- */

const OSM_DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/** "Mo-Su 06:00-18:00" -> "Every day 06:00–18:00"; anything unusual is shown as written. */
export function formatHours(raw?: string | null): string {
  if (!raw) return ''
  const s = raw.trim()
  if (s === '24/7') return t('places.hours-always', 'Open day and night')
  const dayName = (i: number) => new Intl.DateTimeFormat(intlLocale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + i)))
  const parts = s.split(/\s*;\s*/).map((rule) => {
    const m = rule.match(/^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?(?:,(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?)*)\s+(.+)$/)
    const times = (m ? m[2] : rule).replace(/-/g, '–').replace(/\boff\b/, t('places.hours-closed', 'closed'))
    if (!m) return times
    const days = m[1] === 'Mo-Su' ? t('places.hours-every-day', 'Every day') : m[1].split(',').map((g) => g.split('-').map((d) => dayName(OSM_DAYS.indexOf(d))).join('–')).join(', ')
    return `${days} ${times}`
  })
  return parts.join('; ')
}

/* ---------- calendar tie-ins ---------- */

/** The next Nyepi on or after `from`, if it is in the holiday table. */
export const nextNyepi = (from: string): string | undefined =>
  Object.keys(PUBLIC_HOLIDAYS).sort().find((d) => d >= from && PUBLIC_HOLIDAYS[d].name.startsWith('Nyepi'))
