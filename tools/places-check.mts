/**
 * Check the staged OpenStreetMap places before they are imported (apps/cms/src/seed/places/*.json).
 *
 *   npx tsx tools/places-check.mts            # checks destinations against https://cms.bali.day
 *   npx tsx tools/places-check.mts --offline  # skips the destination lookup
 *
 * Errors stop the import; warnings are worth a look. Exit code 1 when there are errors.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const DIR = join(import.meta.dirname, '../apps/cms/src/seed/places')
const TYPES = ['beach', 'market', 'mall', 'playground', 'park', 'square', 'waterfall'] as const
const MARKET_DAYS = new Set(['daily', 'Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon', 'Pasah', 'Beteng', 'Kajeng'])
const FACILITIES = new Set(['parking', 'toilets', 'food', 'shade', 'lifeguard', 'prayer-room', 'wheelchair', 'showers', 'atm'])
const GOOD_FOR = new Set(['kids', 'swimming', 'surfing', 'snorkelling', 'sunset', 'local-life'])
const KEYS = new Set(['osm', 'name', 'type', 'lat', 'lng', 'destination', 'area', 'address', 'openingHours', 'website', 'wikidata', 'marketDay', 'marketHours', 'facilities', 'goodFor'])
// Names that are a category, not a place.
const GENERIC = /^(beach|pantai|pasar|market|playground|taman|park|lapangan|alun-alun|air terjun|waterfall|mall|toilet|parkir|parking)$/i

const offline = process.argv.includes('--offline')
const errors: string[] = []
const warnings: string[] = []

let destinations: Set<string> | null = null
if (!offline) {
  try {
    const r = await fetch('https://cms.bali.day/api/destinations?limit=1000&depth=0&where[status][equals]=published')
    const j = (await r.json()) as { docs: { slug: string }[] }
    destinations = new Set(j.docs.map((d) => d.slug))
  } catch (e) {
    warnings.push(`could not load destinations (${(e as Error).message}); run again online or use --offline`)
  }
}

const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = Math.PI / 180
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

type P = Record<string, unknown> & { osm: string; name: string; type: string; lat: number; lng: number }
const all: (P & { file: string })[] = []
const seen = new Map<string, string>()

for (const type of TYPES) {
  const file = `${type}.json`
  let rows: unknown
  try {
    rows = JSON.parse(readFileSync(join(DIR, file), 'utf8'))
  } catch (e) {
    errors.push(`${file}: not valid JSON (${(e as Error).message})`)
    continue
  }
  if (!Array.isArray(rows)) {
    errors.push(`${file}: must be a JSON array`)
    continue
  }
  rows.forEach((row, i) => {
    const at = `${file}[${i}]`
    if (!row || typeof row !== 'object') return errors.push(`${at}: not an object`)
    const p = row as P
    const id = `${at} ${p.name ?? ''}`.trim()
    for (const k of Object.keys(p)) if (!KEYS.has(k)) errors.push(`${id}: unknown field "${k}"`)
    if (typeof p.osm !== 'string' || !/^(node|way|relation)\/\d+$/.test(p.osm)) errors.push(`${id}: osm must look like "way/123456"`)
    else if (seen.has(p.osm)) errors.push(`${id}: ${p.osm} is already in ${seen.get(p.osm)}`)
    else seen.set(p.osm, at)
    if (typeof p.name !== 'string' || p.name.trim().length < 3) errors.push(`${id}: name missing or too short`)
    else {
      if (GENERIC.test(p.name.trim())) errors.push(`${id}: "${p.name}" is a category, not a name`)
      if (p.name !== p.name.trim() || /\s{2,}/.test(p.name)) errors.push(`${id}: name has extra spaces`)
      if (p.name.length > 3 && p.name === p.name.toUpperCase() && /[A-Z]/.test(p.name)) warnings.push(`${id}: name is ALL CAPS`)
      if (p.name.length > 80) warnings.push(`${id}: very long name`)
    }
    if (p.type !== type) errors.push(`${id}: type "${p.type}" in ${file}`)
    if (typeof p.lat !== 'number' || p.lat < -9.2 || p.lat > -8.0) errors.push(`${id}: lat outside Bali (−9.2…−8.0)`)
    if (typeof p.lng !== 'number' || p.lng < 114.4 || p.lng > 115.8) errors.push(`${id}: lng outside Bali (114.4…115.8)`)
    if (p.destination != null) {
      if (typeof p.destination !== 'string') errors.push(`${id}: destination must be a slug or null`)
      else if (destinations && !destinations.has(p.destination)) errors.push(`${id}: destination "${p.destination}" is not a bali.day destination`)
    } else warnings.push(`${id}: no destination`)
    for (const k of ['area', 'address', 'openingHours', 'website', 'wikidata', 'marketHours'] as const) {
      if (p[k] != null && typeof p[k] !== 'string') errors.push(`${id}: ${k} must be text or null`)
    }
    if (typeof p.website === 'string' && !/^https?:\/\/[^\s]+$/.test(p.website)) errors.push(`${id}: website must start with http(s)://`)
    if (typeof p.wikidata === 'string' && !/^Q\d+$/.test(p.wikidata)) errors.push(`${id}: wikidata must look like "Q123"`)
    if (typeof p.openingHours === 'string' && p.openingHours.length > 200) warnings.push(`${id}: openingHours is unusually long`)
    const arr = (k: string, allowed: Set<string>) => {
      if (p[k] == null) return
      if (!Array.isArray(p[k])) return errors.push(`${id}: ${k} must be a list`)
      for (const v of p[k] as unknown[]) if (typeof v !== 'string' || !allowed.has(v)) errors.push(`${id}: ${k} has unknown value "${String(v)}"`)
    }
    arr('marketDay', MARKET_DAYS)
    arr('facilities', FACILITIES)
    arr('goodFor', GOOD_FOR)
    if (type !== 'market' && ((p.marketDay as unknown[]) ?? []).length) errors.push(`${id}: marketDay only belongs on markets`)
    all.push({ ...p, file: at })
  })
}

// Probable duplicates: same type, same or very similar name, within 300 m.
const norm = (s: string) => s.toLowerCase().replace(/^(pantai|pasar|taman|lapangan|air terjun|alun-alun)\s+/, '').replace(/[^a-z0-9]/g, '')
for (let i = 0; i < all.length; i++) {
  for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j]
    if (a.type !== b.type || typeof a.lat !== 'number' || typeof b.lat !== 'number') continue
    if (norm(String(a.name)) === norm(String(b.name)) && km(a, b) < 0.3) errors.push(`${a.file} and ${b.file}: "${a.name}" looks like the same place twice`)
  }
}

for (const w of warnings) console.log(`warn  ${w}`)
for (const e of errors) console.log(`ERROR ${e}`)
const byType = TYPES.map((t) => `${t} ${all.filter((p) => p.type === t).length}`).join(', ')
console.log(`\n${byType}\n${errors.length} errors, ${warnings.length} warnings`)
process.exit(errors.length ? 1 : 0)
