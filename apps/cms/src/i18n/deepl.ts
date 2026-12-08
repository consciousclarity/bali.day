/**
 * DeepL client for translating Bali Day from English, with a glossary that keeps Balinese terms
 * unchanged, placeholder protection ({name}), Lexical rich-text support and automatic checks.
 */

export type Target = 'id' | 'fr'

/** Balinese and brand terms that must stay exactly as they are in every language. */
export const GLOSSARY = [
  'Bali Day', 'Galungan', 'Kuningan', 'Nyepi', 'odalan', 'Odalan', 'penjor', 'banjar', 'wuku', 'sasih', 'Purnama', 'Tilem',
  'dewasa ayu', 'Dewasa ayu', 'pura', 'Pura', 'pemangku', 'sulinggih', 'pedanda', 'canang', 'Kecak', 'Legong', 'Barong',
  'ogoh-ogoh', 'Saraswati', 'Pagerwesi', 'Siwaratri', 'Melasti', 'Ngembak Geni', 'Pengerupukan', 'Tumpek', 'Kajeng Kliwon',
  'Penampahan', 'pawukon', 'Saka', 'subak', 'gamelan', 'penanggal', 'pangelong', 'otonan', 'wariga', 'Ngusaba',
  'Redite', 'Soma', 'Anggara', 'Buda', 'Wraspati', 'Sukra', 'Saniscara', 'Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon',
]

const key = () => process.env.DEEPL_API_KEY?.trim() || ''
const FREE = 'https://api-free.deepl.com'
const PAID = 'https://api.deepl.com'
// Free keys end in ":fx" and use api-free; paid plans (Developer, Growth, Pro) use api.deepl.com.
// DEEPL_API_URL overrides; a 403 on one endpoint is retried once on the other.
let host = process.env.DEEPL_API_URL?.replace(/\/$/, '') || ''
const defaultHost = () => (key().endsWith(':fx') ? FREE : PAID)

async function deepl<T>(path: string, init: RequestInit = {}): Promise<T> {
  const call = (base: string) => fetch(`${base}${path}`, {
    ...init,
    headers: { Authorization: `DeepL-Auth-Key ${key()}`, 'Content-Type': 'application/json', ...(init.headers ?? {}) },
  })
  const base = host || defaultHost()
  let res = await call(base)
  if (res.status === 403 && !process.env.DEEPL_API_URL) {
    const other = base === FREE ? PAID : FREE
    const retry = await call(other)
    if (retry.ok) { host = other; res = retry }
  }
  if (!res.ok) throw new Error(`DeepL ${res.status} ${path}: ${(await res.text()).slice(0, 200)}`)
  return (await res.json()) as T
}

export const deeplConfigured = () => Boolean(key())

/** Characters left this billing period. */
export async function remainingChars(): Promise<number> {
  const u = await deepl<{ character_count?: number; character_limit?: number }>('/v2/usage')
  const left = Number(u.character_limit) - Number(u.character_count ?? 0)
  return Number.isFinite(left) ? Math.max(0, left) : Number.POSITIVE_INFINITY // no limit reported: TRANSLATE_MAX_CHARS caps the run
}

const glossaryIds: Partial<Record<Target, string>> = {}
/** One glossary per target language, created once and reused (name bali-day-en-<target>). */
async function glossary(target: Target): Promise<string> {
  if (glossaryIds[target]) return glossaryIds[target]!
  const name = `bali-day-en-${target}-v1`
  const list = await deepl<{ glossaries: { glossary_id: string; name: string }[] }>('/v2/glossaries')
  const found = list.glossaries.find((g) => g.name === name)
  if (found) return (glossaryIds[target] = found.glossary_id)
  const entries = [...new Set(GLOSSARY)].map((t) => `${t}\t${t}`).join('\n')
  const created = await deepl<{ glossary_id: string }>('/v2/glossaries', {
    method: 'POST',
    body: JSON.stringify({ name, source_lang: 'en', target_lang: target, entries, entries_format: 'tsv' }),
  })
  return (glossaryIds[target] = created.glossary_id)
}

// {placeholders} travel as <ph>name</ph>, which DeepL leaves alone (ignore_tags).
const protect = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\{(\w+)\}/g, '<ph>$1</ph>')
const unprotect = (s: string) => s.replace(/<ph>(\w+)<\/ph>/g, '{$1}').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

/** Characters sent to DeepL so far in this run. */
export const usage = { chars: 0 }

/** Translate plain strings (keeps order). Empty strings are passed through. */
export async function translateTexts(texts: string[], target: Target): Promise<string[]> {
  const out = [...texts]
  const todo = texts.map((t, i) => ({ t, i })).filter((x) => x.t && x.t.trim())
  const gid = await glossary(target)
  for (let start = 0; start < todo.length; ) {
    const batch: typeof todo = []
    let size = 0
    while (start < todo.length && batch.length < 50 && size + todo[start].t.length < 30_000) {
      size += todo[start].t.length
      batch.push(todo[start++])
    }
    if (!batch.length) batch.push(todo[start++]) // one very long text on its own
    const res = await deepl<{ translations: { text: string }[] }>('/v2/translate', {
      method: 'POST',
      body: JSON.stringify({
        text: batch.map((b) => protect(b.t)), source_lang: 'EN', target_lang: target.toUpperCase(), glossary_id: gid,
        tag_handling: 'xml', ignore_tags: ['ph'], preserve_formatting: true,
      }),
    })
    usage.chars += batch.reduce((n, b) => n + b.t.length, 0)
    res.translations.forEach((tr, k) => (out[batch[k].i] = unprotect(tr.text)))
  }
  return out
}

/* ---------- Lexical rich text ---------- */

type LexNode = { type?: string; text?: string; children?: LexNode[]; [k: string]: unknown }

/** Blocks whose text is translated as one unit (keeps sentence context and inline formatting). */
function blocks(node: LexNode, acc: LexNode[][] = []): LexNode[][] {
  const kids = node.children ?? []
  if (kids.some((c) => c.type === 'text')) {
    const leaves: LexNode[] = []
    const walk = (n: LexNode) => (n.type === 'text' ? leaves.push(n) : (n.children ?? []).forEach(walk))
    kids.forEach(walk)
    acc.push(leaves)
  } else kids.forEach((c) => blocks(c, acc))
  return acc
}

/** Translate a Lexical document in place (returns a translated copy). */
export async function translateLexical(doc: unknown, target: Target): Promise<unknown> {
  if (!doc || typeof doc !== 'object' || !(doc as { root?: LexNode }).root) return doc
  const copy = JSON.parse(JSON.stringify(doc)) as { root: LexNode }
  const units = blocks(copy.root).filter((leaves) => leaves.some((l) => l.text?.trim()))
  const xml = units.map((leaves) => leaves.map((l, i) => `<s i="${i}">${protect(l.text ?? '')}</s>`).join(''))
  if (!xml.length) return copy
  const gid = await glossary(target)
  const res: string[] = []
  for (let i = 0; i < xml.length; i += 40) {
    const part = xml.slice(i, i + 40)
    const r = await deepl<{ translations: { text: string }[] }>('/v2/translate', {
      method: 'POST',
      body: JSON.stringify({ text: part, source_lang: 'EN', target_lang: target.toUpperCase(), glossary_id: gid, tag_handling: 'xml', ignore_tags: ['ph'], preserve_formatting: true }),
    })
    usage.chars += part.reduce((n, t) => n + t.replace(/<[^>]+>/g, '').length, 0)
    res.push(...r.translations.map((t) => t.text))
  }
  for (let u = 0; u < units.length; u++) {
    const parts = [...res[u].matchAll(/<s i="(\d+)">([\s\S]*?)<\/s>/g)]
    if (parts.length === units[u].length) parts.forEach((m) => (units[u][Number(m[1])].text = unprotect(m[2])))
    else {
      // Tags were merged: put the whole sentence in the first leaf, keeping its formatting.
      units[u][0].text = unprotect(res[u].replace(/<\/?s[^>]*>/g, ''))
      for (let k = 1; k < units[u].length; k++) units[u][k].text = ''
    }
  }
  return copy
}

/** Plain text of a Lexical document, for checks and character counts. */
export const lexicalText = (doc: unknown): string =>
  doc && typeof doc === 'object' && (doc as { root?: LexNode }).root ? blocks((doc as { root: LexNode }).root).map((l) => l.map((n) => n.text ?? '').join('')).join('\n') : ''

/* ---------- Checks ---------- */

/** Problems that suggest a broken translation; empty when it looks fine. */
export function check(source: string, target: string): string[] {
  const issues: string[] = []
  if (!source.trim()) return issues
  if (!target.trim()) return ['empty translation']
  for (const term of GLOSSARY) if (new RegExp(`\\b${term}\\b`).test(source) && !new RegExp(`\\b${term}\\b`, 'i').test(target)) issues.push(`lost term "${term}"`)
  const nums = (s: string) => (s.match(/\d+(?:[.:]\d+)?/g) ?? []).sort().join(',')
  if (nums(source) !== nums(target)) issues.push('numbers differ')
  const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',')
  if (ph(source) !== ph(target)) issues.push('placeholders differ')
  if (source.length > 25 && source.trim() === target.trim()) issues.push('left in English')
  return issues
}
