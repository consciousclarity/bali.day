/**
 * Collect every interface text of the website into apps/cms/src/i18n/strings.en.json.
 * Sources: t('key', "English") / tr(...) calls in apps/web/src, and data texts registered with
 * localizedRecord / localizedItem / REGISTRY. Run from the repo root: npm run i18n:extract -w apps/web
 * The CMS task "sync-strings" (and POST /api/ui-strings/run-translation) loads this file.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

process.env.CMS_URL ||= 'http://localhost:3001'
const root = join(import.meta.dirname, '..')
const src = join(root, 'apps/web/src')

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f)
  return statSync(p).isDirectory() ? files(p) : /\.(astro|ts)$/.test(f) ? [p] : []
})

const out = new Map<string, { source: string; context: string }>()
const conflicts: string[] = []
const add = (key: string, source: string, context: string) => {
  const prev = out.get(key)
  if (prev && prev.source !== source) conflicts.push(`${key}: "${prev.source}" vs "${source}" (${context})`)
  if (!prev) out.set(key, { source, context })
}

// t('key', "text") or t('key', 'text'), optionally aliased as tr.
const CALL = /(?<![\w.])(?:t|tr)\(\s*'([\w.-]+)',\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g
for (const f of files(src).filter((p) => !p.endsWith('lib/i18n.ts'))) {
  const text = readFileSync(f, 'utf8')
  for (const m of text.matchAll(CALL)) {
    const lit = m[2]
    const source = lit.startsWith('"') ? JSON.parse(lit) : JSON.parse('"' + lit.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"') + '"')
    add(m[1], source, relative(src, f))
  }
}

// Data texts register themselves when their modules load.
const { REGISTRY } = await import(join(src, 'lib/i18n.ts'))
for (const mod of ['balinese', 'dewasa', 'odalan', 'planner', 'regular', 'holidays', 'nav', 'closures', 'prayer']) await import(join(src, `lib/${mod}.ts`))
for (const [key, source] of REGISTRY as Map<string, string>) add(key, source, 'data')

const list = [...out].sort(([a], [b]) => a.localeCompare(b)).map(([key, v]) => ({ key, source: v.source, context: v.context }))
writeFileSync(join(root, 'apps/cms/src/i18n/strings.en.json'), JSON.stringify(list, null, 1) + '\n')
const words = list.reduce((n, s) => n + s.source.split(/\s+/).length, 0)
const chars = list.reduce((n, s) => n + s.source.length, 0)
console.log(`${list.length} texts, ${words} words, ${chars} characters`)
if (conflicts.length) { console.error(`Same key, different English:\n  ${conflicts.join('\n  ')}`); process.exitCode = 1 }
