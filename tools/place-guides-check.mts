/**
 * Check the written place guides and verified market days (apps/cms/src/seed/places/editorial.ts).
 *
 *   npx tsx tools/place-guides-check.mts
 *
 * Errors: unknown OSM id, wrong type for market days, unknown tag values, excerpt too long for the
 * meta description, a guide without sources, travel clichés, prices, phone numbers or clock times.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PLACE_EDITORIAL } from '../apps/cms/src/seed/places/editorial.ts'

const DIR = join(import.meta.dirname, '../apps/cms/src/seed/places')
const TYPES = ['beach', 'market', 'mall', 'playground', 'park', 'square', 'waterfall']
const staged = new Map<string, { name: string; type: string }>()
for (const t of TYPES) for (const p of JSON.parse(readFileSync(join(DIR, `${t}.json`), 'utf8'))) staged.set(p.osm, p)

const MARKET_DAYS = new Set(['daily', 'Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon', 'Pasah', 'Beteng', 'Kajeng'])
const GOOD_FOR = new Set(['kids', 'swimming', 'surfing', 'snorkelling', 'sunset', 'local-life'])
const CLICHES = /\b(hidden gem|nestled|tapestry|must[- ]visit|must[- ]see|breathtaking|tranquil oasis|something for everyone|paradise|unforgettable|stunning|enchanting|magical|vibrant)\b/i
const PRICE = /\b(IDR|Rp\.?)\s?\d|\d[\d.,]*\s?(IDR|rupiah)\b|\$\s?\d/i
const PHONE = /\+62|\b0\d{2,3}[- ]?\d{3,4}[- ]?\d{3,4}\b/
const CLOCK = /\b\d{1,2}[.:]\d{2}\b|\b\d{1,2}\s?(am|pm)\b/i
const MIN_BODY_WORDS = 120

const errors: string[] = []
const seen = new Set<string>()
let guides = 0
let days = 0

for (const e of PLACE_EDITORIAL) {
  const at = `${e.osm} ${e.name}`
  if (seen.has(e.osm)) errors.push(`${at}: listed twice`)
  seen.add(e.osm)
  const p = staged.get(e.osm)
  if (!p) { errors.push(`${at}: not among the imported places`); continue }
  if (p.name !== e.name) errors.push(`${at}: name differs from the imported record ("${p.name}")`)
  for (const v of e.goodFor ?? []) if (!GOOD_FOR.has(v)) errors.push(`${at}: unknown goodFor "${v}"`)
  if (e.marketDay?.length) {
    days++
    if (p.type !== 'market') errors.push(`${at}: market days on a ${p.type}`)
    for (const v of e.marketDay) if (!MARKET_DAYS.has(v)) errors.push(`${at}: unknown market day "${v}"`)
    if (!e.sources?.length) errors.push(`${at}: market days need a source`)
  }
  if (e.body) {
    guides++
    if (!e.excerpt) errors.push(`${at}: a guide needs an excerpt`)
    if (!e.sources?.length) errors.push(`${at}: a guide needs sources`)
    const words = e.body.split(/\s+/).filter(Boolean).length
    if (words < MIN_BODY_WORDS) errors.push(`${at}: body is thin (${words} words, at least ${MIN_BODY_WORDS})`)
  }
  if (e.excerpt && e.excerpt.length > 170) errors.push(`${at}: excerpt is ${e.excerpt.length} characters; the meta description allows 170`)
  for (const s of e.sources ?? []) if (s.url && !/^https:\/\//.test(s.url)) errors.push(`${at}: source URL must be https: ${s.url}`)
  const text = [e.excerpt, e.body, e.safety].filter(Boolean).join('\n')
  const hit = (re: RegExp, what: string) => { const m = text.match(re); if (m) errors.push(`${at}: ${what} "${m[0]}"`) }
  hit(CLICHES, 'travel cliché')
  hit(PRICE, 'price')
  hit(PHONE, 'phone number')
  hit(CLOCK, 'clock time')
  if (text.includes('—')) errors.push(`${at}: em dash; use a comma, colon or full stop`)
}

for (const e of errors) console.log(`ERROR ${e}`)
console.log(`\n${guides} guides, ${days} markets with verified days\n${errors.length} errors`)
process.exit(errors.length ? 1 : 0)
