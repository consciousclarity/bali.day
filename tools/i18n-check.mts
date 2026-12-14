/**
 * Check translation files against the English export before import.
 * Usage (repo root): npx tsx tools/i18n-check.mts id [collection...]
 * Errors block the import of that entry; warnings are for the reviewer.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { GLOSSARY } from '../apps/cms/src/i18n/deepl.ts'
import { unitText } from '../apps/cms/src/i18n/lexical.ts'
import { isTarget, TARGETS } from '../apps/cms/src/i18n/locales.ts'

const [lang, ...only] = process.argv.slice(2)
if (!lang || !isTarget(lang)) { console.error(`usage: i18n-check.mts ${TARGETS.join('|')} [collection...]`); process.exit(2) }
// Chinese, Japanese and Korean need far fewer characters than English.
const CJK = lang === 'zh' || lang === 'ja' || lang === 'ko'
const [minRatio, maxRatio] = CJK ? [0.12, 1.2] : [0.35, 2.5]
const dir = join(import.meta.dirname, '../apps/cms/src/i18n/translations')
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'))
const ENGLISH = /\b(the|and|with|from|which|their|you|your|this|that|is|are|of)\b/gi

let errors = 0, warnings = 0
const err = (where: string, msg: string) => { errors++; console.log(`ERROR ${where}: ${msg}`) }
const warn = (where: string, msg: string) => { warnings++; console.log(`warn  ${where}: ${msg}`) }

function compare(where: string, en: string, tr: string | undefined, rich = false) {
  if (tr === undefined || tr === null || !String(tr).trim()) return err(where, 'missing')
  const a = rich ? unitText(en) : en, b = rich ? unitText(tr) : tr
  const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join()
  if (ph(en) !== ph(tr)) err(where, `placeholders ${ph(en)} -> ${ph(tr)}`)
  if (rich) {
    const tags = (s: string) => (s.match(/<s i="\d+">/g) ?? []).sort().join()
    if (tags(en) !== tags(tr)) warn(where, 'formatting tags changed (text will lose bold/links in this paragraph)')
    if (/<(?!\/?s[ >])/.test(tr.replace(/<s i="\d+">|<\/s>/g, ''))) err(where, 'unexpected markup')
  } else {
    const html = (s: string) => (s.match(/<\/?(?:a|strong|em|b|i|br|code|span)(?:\s[^>]*)?>/gi) ?? []).join()
    if (html(en) !== html(tr)) err(where, `html tags ${html(en)} -> ${html(tr)}`)
  }
  for (const term of GLOSSARY) if (new RegExp(`\\b${term}\\b`).test(a) && !new RegExp(`\\b${term}\\b`, 'i').test(b)) warn(where, `term "${term}" not kept`)
  const nums = (s: string) => (s.match(/\d+/g) ?? []).sort().join()
  if (nums(a) !== nums(b)) warn(where, `numbers ${nums(a)} -> ${nums(b)}`)
  if (a.length > 30 && a.trim() === b.trim()) warn(where, 'identical to English')
  if ((b.match(ENGLISH) ?? []).length >= 3) warn(where, 'looks partly English')
  if (CJK && a.length > 40 && !/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(b)) err(where, 'no Chinese, Japanese or Korean characters')
  if (lang === 'ru' && a.length > 40 && !/[\u0400-\u04ff]/.test(b)) err(where, 'no Cyrillic characters')
  if (b.length > a.length * maxRatio + 20 || b.length < a.length * minRatio) warn(where, `length ${a.length} -> ${b.length}`)
}

const files = ['strings', 'temples', 'categories', 'events', 'pages', 'places', 'tours', 'destinations'].filter((f) => !only.length || only.includes(f))
for (const f of files) {
  const tp = join(dir, lang, `${f}.json`)
  if (!existsSync(tp)) { console.log(`--    ${f}: not translated yet`); continue }
  const en = read(join(dir, 'en', `${f}.json`)), tr = read(tp)
  if (f === 'strings') {
    let n = 0
    for (const [k, v] of Object.entries(tr as Record<string, string>)) { if (!(k in en)) warn(`strings.${k}`, 'key not in English (old?)'); else { compare(`strings.${k}`, en[k], v); n++ } }
    console.log(`--    strings: ${n}/${Object.keys(en).length} translated`)
    continue
  }
  const byId = new Map((en as any[]).map((e) => [e.id, e]))
  let n = 0
  for (const t of tr as any[]) {
    const e = byId.get(t.id)
    if (!e) { warn(`${f}#${t.id}`, 'not in English export'); continue }
    if (t.hash !== e.hash) warn(`${f}/${e.slug}`, 'English changed since this was translated (re-check)')
    for (const [k, v] of Object.entries(e.fields as Record<string, string>)) compare(`${f}/${e.slug}.${k}`, v, t.fields?.[k])
    // The CMS refuses search descriptions over 170 characters (fields/index.ts).
    const desc = t.fields?.['seo.description']
    if (typeof desc === 'string' && [...desc].length > 170) err(`${f}/${e.slug}.seo.description`, `${[...desc].length} characters; the CMS allows 170`)
    if (e.body) {
      if (!t.body) { if (t.bodyLater !== true) err(`${f}/${e.slug}.body`, 'missing (set "bodyLater": true to import the fields only)') }
      else if (t.body.length !== e.body.length) err(`${f}/${e.slug}.body`, `${t.body.length} paragraphs, English has ${e.body.length}`)
      else e.body.forEach((u: string, i: number) => compare(`${f}/${e.slug}.body[${i}]`, u, t.body[i], true))
    }
    n++
  }
  console.log(`--    ${f}: ${n}/${(en as any[]).length} documents`)
}
console.log(`\n${errors} errors, ${warnings} warnings`)
process.exitCode = errors ? 1 : 0
