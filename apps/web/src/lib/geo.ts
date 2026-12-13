/**
 * Bali geography helpers and curated fallback coordinates.
 *
 * Whenever a CMS document has `geo.lat` and `geo.lng`, those exact coordinates are used.
 * These fallback points keep the map complete for destinations, temples, outings,
 * regular shows and notices whose CMS geo field has not been filled in yet, and map
 * places to the planner's drive-time regions so any pin can show realistic travel time.
 */
import type { Base } from './planner'

export type LatLng = { lat: number; lng: number }
export type MapRegion = 'south' | 'bukit' | 'sanur' | 'ubud' | 'batur' | 'bedugul' | 'north' | 'east' | 'klungkung' | 'west' | 'penida'

/** Bounding box covering Bali and the Nusa islands (MapLibre [west, south, east, north]). */
export const BALI_BOUNDS: [[number, number], [number, number]] = [
  [114.35, -9.00],
  [115.80, -8.02],
]
export const BALI_CENTER: [number, number] = [115.1889, -8.4595]

export const validPoint = (g?: { lat?: number | null; lng?: number | null } | null): LatLng | null => {
  if (!g || typeof g.lat !== 'number' || typeof g.lng !== 'number') return null
  if (!Number.isFinite(g.lat) || !Number.isFinite(g.lng)) return null
  if (g.lat < -9.4 || g.lat > -7.8 || g.lng < 114.2 || g.lng > 116.1) return null
  return { lat: g.lat, lng: g.lng }
}

/** Planner bases on the map. */
export const BASE_COORDS: Record<Base, LatLng> = {
  ubud: { lat: -8.5069, lng: 115.2625 },
  seminyak: { lat: -8.6913, lng: 115.1682 },
  uluwatu: { lat: -8.8149, lng: 115.0884 },
  'nusa-dua': { lat: -8.8005, lng: 115.2333 },
  sanur: { lat: -8.6910, lng: 115.2623 },
  amed: { lat: -8.3346, lng: 115.6475 },
  lovina: { lat: -8.1520, lng: 115.0253 },
  munduk: { lat: -8.2683, lng: 115.0802 },
}

/** Curated coordinates for Bali destinations (regencies and towns), by slug. */
export const DESTINATION_COORDS: Record<string, LatLng> = {
  // Regencies
  'badung-denpasar': { lat: -8.6500, lng: 115.1850 },
  badung: { lat: -8.5806, lng: 115.1767 },
  denpasar: { lat: -8.6500, lng: 115.2167 },
  'denpasar-city': { lat: -8.6563, lng: 115.2167 },
  gianyar: { lat: -8.5375, lng: 115.3256 },
  bangli: { lat: -8.4547, lng: 115.3549 },
  'bangli-city': { lat: -8.4547, lng: 115.3549 },
  buleleng: { lat: -8.1120, lng: 115.0882 },
  jembrana: { lat: -8.3539, lng: 114.6216 },
  karangasem: { lat: -8.4480, lng: 115.6126 },
  klungkung: { lat: -8.5350, lng: 115.4036 },
  tabanan: { lat: -8.5413, lng: 115.1252 },

  // Towns & areas
  ubud: { lat: -8.5069, lng: 115.2625 },
  sukawati: { lat: -8.5964, lng: 115.2836 },
  'canggu-berawa': { lat: -8.6478, lng: 115.1385 },
  canggu: { lat: -8.6478, lng: 115.1385 },
  seminyak: { lat: -8.6913, lng: 115.1682 },
  legian: { lat: -8.7048, lng: 115.1686 },
  kuta: { lat: -8.7185, lng: 115.1686 },
  sanur: { lat: -8.6910, lng: 115.2623 },
  jimbaran: { lat: -8.7907, lng: 115.1605 },
  ungasan: { lat: -8.8318, lng: 115.1588 },
  uluwatu: { lat: -8.8149, lng: 115.0884 },
  'nusa-dua': { lat: -8.8005, lng: 115.2333 },
  kintamani: { lat: -8.2414, lng: 115.3688 },
  bedugul: { lat: -8.2752, lng: 115.1668 },
  munduk: { lat: -8.2683, lng: 115.0802 },
  lovina: { lat: -8.1520, lng: 115.0253 },
  pemuteran: { lat: -8.1449, lng: 114.6512 },
  'west-bali-national-park': { lat: -8.1333, lng: 114.4833 },
  negara: { lat: -8.3539, lng: 114.6216 },
  amed: { lat: -8.3346, lng: 115.6475 },
  sidemen: { lat: -8.4833, lng: 115.4436 },
  candidasa: { lat: -8.5089, lng: 115.5681 },
  jatiluwih: { lat: -8.3689, lng: 115.1317 },
  'tanah-lot': { lat: -8.6212, lng: 115.0868 },
  'nusa-penida': { lat: -8.7278, lng: 115.5444 },
  lembongan: { lat: -8.6812, lng: 115.4446 },
}

/** Curated coordinates for Bali's major temples, by slug. */
export const TEMPLE_COORDS: Record<string, LatLng> = {
  'tanah-lot': { lat: -8.6212, lng: 115.0868 },
  uluwatu: { lat: -8.8291, lng: 115.0849 },
  'taman-ayun': { lat: -8.5416, lng: 115.1726 },
  'ulun-danu-beratan': { lat: -8.2752, lng: 115.1668 },
  lempuyang: { lat: -8.3916, lng: 115.6311 },
  batukaru: { lat: -8.3712, lng: 115.1023 },
  petitenget: { lat: -8.6798, lng: 115.1508 },
  sakenan: { lat: -8.7254, lng: 115.2286 },
  besakih: { lat: -8.3743, lng: 115.4509 },
  'ulun-danu-batur': { lat: -8.2547, lng: 115.3366 },
  'goa-lawah': { lat: -8.5515, lng: 115.4689 },
  kehen: { lat: -8.4422, lng: 115.3578 },
  'goa-gajah': { lat: -8.5234, lng: 115.2870 },
  'penataran-ped': { lat: -8.6808, lng: 115.5177 },
  pulaki: { lat: -8.1456, lng: 114.6820 },
  andakasa: { lat: -8.4856, lng: 115.5050 },
  'silawana-hyang-sari': { lat: -8.5262, lng: 115.5122 },
  'pucak-tedung': { lat: -8.4368, lng: 115.2383 },
}

/** Curated coordinates for the trip planner's outings, by outing slug. */
export const OUTING_COORDS: Record<string, LatLng> = {
  tegallalang: { lat: -8.4312, lng: 115.2793 },
  'tirta-empul': { lat: -8.4156, lng: 115.3153 },
  'goa-gajah': TEMPLE_COORDS['goa-gajah'],
  campuhan: { lat: -8.5015, lng: 115.2546 },
  'monkey-forest': { lat: -8.5189, lng: 115.2584 },
  'ubud-cooking': { lat: -8.4985, lng: 115.2682 },
  'ayung-rafting': { lat: -8.4810, lng: 115.2425 },
  'ubud-yoga': { lat: -8.4960, lng: 115.2575 },
  'ubud-spa': { lat: -8.5085, lng: 115.2660 },
  'ubud-jungle-swing': { lat: -8.4638, lng: 115.2405 },
  'batubulan-barong': { lat: -8.6172, lng: 115.2544 },
  'ubud-art': { lat: -8.5458, lng: 115.2747 },
  penglipuran: { lat: -8.4220, lng: 115.3596 },
  kehen: TEMPLE_COORDS.kehen,
  'goa-lawah': TEMPLE_COORDS['goa-lawah'],
  besakih: TEMPLE_COORDS.besakih,
  lempuyang: TEMPLE_COORDS.lempuyang,
  sidemen: DESTINATION_COORDS.sidemen,
  'east-coast': { lat: -8.4632, lng: 115.6305 },
  'amed-snorkel': { lat: -8.3389, lng: 115.6596 },
  'batur-sunrise': { lat: -8.2419, lng: 115.3753 },
  'batur-springs': { lat: -8.2463, lng: 115.4021 },
  'ulun-danu-batur': TEMPLE_COORDS['ulun-danu-batur'],
  'ulun-danu-beratan': TEMPLE_COORDS['ulun-danu-beratan'],
  'munduk-trek': { lat: -8.2683, lng: 115.0802 },
  jatiluwih: DESTINATION_COORDS.jatiluwih,
  batukaru: TEMPLE_COORDS.batukaru,
  'taman-ayun': TEMPLE_COORDS['taman-ayun'],
  'tanah-lot': TEMPLE_COORDS['tanah-lot'],
  sekumpul: { lat: -8.1707, lng: 115.1859 },
  'lovina-dolphins': { lat: -8.1520, lng: 115.0253 },
  menjangan: { lat: -8.0975, lng: 114.5142 },
  'uluwatu-kecak': TEMPLE_COORDS.uluwatu,
  'bukit-beaches': { lat: -8.8479, lng: 115.1610 },
  'jimbaran-seafood': { lat: -8.7805, lng: 115.1671 },
  'surf-lesson': { lat: -8.7185, lng: 115.1686 },
  'canggu-sunset': { lat: -8.6595, lng: 115.1255 },
  'sanur-morning': { lat: -8.6910, lng: 115.2650 },
  denpasar: { lat: -8.6563, lng: 115.2167 },
  'nusa-penida': { lat: -8.7511, lng: 115.4741 },
}

/** Nightly regular performances. */
export const REGULAR_COORDS: Record<string, LatLng> = {
  'kecak-uluwatu': { lat: -8.8294, lng: 115.0853 },
  'ubud-palace-dance': { lat: -8.5067, lng: 115.2626 },
}

/** Approximate region lookup from coordinates, used to show drive-time estimates from any base. */
export function regionFromPoint(p: LatLng): MapRegion {
  if (p.lng > 115.42 && p.lat < -8.63) return 'penida'
  if (p.lat < -8.755) return 'bukit'
  if (p.lat < -8.615 && p.lng >= 115.195 && p.lng < 115.32) return 'sanur'
  if (p.lat < -8.615 && p.lng < 115.195) return 'south'
  if (p.lat > -8.215) return 'north'
  if (p.lng > 115.43) return 'east'
  if (p.lat < -8.33 && p.lng >= 115.33 && p.lng <= 115.43) return 'klungkung'
  if (p.lat <= -8.19 && p.lat >= -8.34 && p.lng >= 115.28) return 'batur'
  if (p.lat >= -8.34 && p.lng >= 115.03 && p.lng < 115.28) return 'bedugul'
  if (p.lng < 115.195) return 'west'
  return 'ubud'
}

/** Match a free-text notice area ("Ubud centre", "Bypass Ngurah Rai near Sanur") to a Bali point. */
const AREA_PATTERNS: [RegExp, LatLng][] = [
  [/ubud|tegallalang|tampaksiring/i, DESTINATION_COORDS.ubud],
  [/canggu|berawa|pererenan/i, DESTINATION_COORDS.canggu],
  [/seminyak|petitenget|kerobokan/i, DESTINATION_COORDS.seminyak],
  [/kuta|legian|airport|ngurah rai/i, DESTINATION_COORDS.kuta],
  [/sanur|serangan/i, DESTINATION_COORDS.sanur],
  [/denpasar|renon|sesetan/i, DESTINATION_COORDS['denpasar-city']],
  [/uluwatu|pecatu|ungasan|bukit|jimbaran/i, DESTINATION_COORDS.uluwatu],
  [/nusa dua|benoa|tanjung benoa/i, DESTINATION_COORDS['nusa-dua']],
  [/penida|lembongan|ceningan/i, DESTINATION_COORDS['nusa-penida']],
  [/kintamani|batur/i, DESTINATION_COORDS.kintamani],
  [/bedugul|beratan|munduk/i, DESTINATION_COORDS.bedugul],
  [/lovina|singaraja|buleleng/i, DESTINATION_COORDS.lovina],
  [/pemuteran|menjangan|gilimanuk/i, DESTINATION_COORDS.pemuteran],
  [/amed|tulamben|karangasem|amlapura|candidasa|padangbai/i, DESTINATION_COORDS.candidasa],
  [/sidemen|besakih/i, DESTINATION_COORDS.sidemen],
  [/klungkung|semarapura|goa lawah/i, DESTINATION_COORDS.klungkung],
  [/bangli|penglipuran/i, DESTINATION_COORDS.bangli],
  [/gianyar|sukawati|batubulan/i, DESTINATION_COORDS.gianyar],
  [/tabanan|tanah lot|jatiluwih|mengwi/i, DESTINATION_COORDS.tabanan],
  [/negara|jembrana/i, DESTINATION_COORDS.negara],
]

export function pointFromAreaText(text?: string | null): LatLng | null {
  if (!text) return null
  for (const [re, pt] of AREA_PATTERNS) if (re.test(text)) return pt
  return null
}

/**
 * Resolve a point from CMS geo first, then linked temple/destination geo, then curated slug fallbacks.
 */
export function resolvePoint(opts: {
  geo?: { lat?: number | null; lng?: number | null } | null
  templeSlug?: string | null
  destinationSlug?: string | null
  destinationGeo?: { lat?: number | null; lng?: number | null } | null
  areaText?: string | null
}): LatLng | null {
  return (
    validPoint(opts.geo) ??
    (opts.templeSlug ? TEMPLE_COORDS[opts.templeSlug] ?? null : null) ??
    validPoint(opts.destinationGeo) ??
    (opts.destinationSlug ? DESTINATION_COORDS[opts.destinationSlug] ?? null : null) ??
    pointFromAreaText(opts.areaText)
  )
}

/**
 * Gently fan out items that share identical coordinates (e.g. tours linked to the same town)
 * so individual markers remain clickable instead of stacking invisibly.
 */
export function spreadDuplicateCoords<T extends { lat: number; lng: number }>(items: T[]): T[] {
  const buckets = new Map<string, T[]>()
  for (const item of items) {
    const key = `${item.lat.toFixed(4)},${item.lng.toFixed(4)}`
    const arr = buckets.get(key)
    if (arr) arr.push(item)
    else buckets.set(key, [item])
  }
  for (const group of buckets.values()) {
    if (group.length <= 1) continue
    group.forEach((item, idx) => {
      if (idx === 0) return
      const ring = Math.floor((idx - 1) / 8) + 1
      const angle = ((idx - 1) % 8) * (Math.PI / 4) + ring * 0.35
      const radius = 0.0045 * ring
      item.lat = Number((item.lat + Math.sin(angle) * radius).toFixed(6))
      item.lng = Number((item.lng + Math.cos(angle) * radius).toFixed(6))
    })
  }
  return items
}
