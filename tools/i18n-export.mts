/**
 * Export the English text to translate into apps/cms/src/i18n/translations/en/*.json.
 * Translators (Claude, MiniMax, Gemini or a person) copy a file to ../id/ or ../fr/, translate the
 * values (keeping keys, {placeholders} and <s i="n"> tags), run i18n-check, and the CMS task
 * "import-translations" loads them. Usage (repo root): npx tsx tools/i18n-export.mts [https://cms.bali.day]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { entryOf, SPEC } from '../apps/cms/src/i18n/entries.ts'

const CMS = (process.argv[2] || 'https://cms.bali.day').replace(/\/$/, '')
const dir = join(import.meta.dirname, '../apps/cms/src/i18n/translations')
const get = async (path: string) => { const r = await fetch(`${CMS}/api/${path}`); if (!r.ok) throw new Error(`${r.status} ${path}`); return r.json() as Promise<{ docs: Record<string, any>[] }> }

const hidden = new Set((await get('redirects?limit=5000&depth=0')).docs.map((r) => r.from))
for (const collection of Object.keys(SPEC)) {
  const { docs } = await get(`${collection}?limit=2000&depth=0&locale=en&fallback-locale=none&sort=id`)
  const out: ReturnType<typeof entryOf>[] = []
  for (const d of docs) {
    if (d.slug && hidden.has(`/${collection}/${d.slug}/`)) continue
    const e = entryOf(collection, d)
    if (e) out.push(e)
  }
  writeFileSync(join(dir, 'en', `${collection}.json`), JSON.stringify(out, null, 1) + '\n')
  const chars = out.reduce((n, e) => n + JSON.stringify(e!.fields).length + (e!.body ?? []).join('').length, 0)
  console.log(`${collection}: ${out.length} documents, ~${chars} characters`)
}
// Interface texts as a flat { key: English } map.
const strings = JSON.parse(readFileSync(join(import.meta.dirname, '../apps/cms/src/i18n/strings.en.json'), 'utf8')) as { key: string; source: string }[]
writeFileSync(join(dir, 'en', 'strings.json'), JSON.stringify(Object.fromEntries(strings.map((s) => [s.key, s.source])), null, 1) + '\n')
console.log(`strings: ${strings.length}`)
