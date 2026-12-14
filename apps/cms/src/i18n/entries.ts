/** What gets translated per collection, and the entry format of the translation files (see tools/i18n-export.mts). */
import { createHash } from 'node:crypto'
import { lexicalUnits } from './lexical'

export const SPEC: Record<string, { texts: string[]; rich?: string; arrays?: [string, string][]; seo?: boolean; status?: boolean }> = {
  temples: { texts: ['visitorNote', 'excerpt'], rich: 'body', seo: true, status: true },
  categories: { texts: ['title', 'description'] },
  events: { texts: ['title', 'excerpt'], rich: 'body', seo: true, status: true },
  tours: { texts: ['title', 'excerpt'], rich: 'body', arrays: [['highlights', 'text']], seo: true, status: true },
  destinations: { texts: ['title', 'excerpt'], rich: 'body', seo: true, status: true },
  pages: { texts: ['title', 'excerpt'], rich: 'body', seo: true, status: true },
  places: { texts: ['excerpt', 'feeNote', 'safety'], rich: 'body', seo: true, status: true },
}
export const COLLECTIONS = Object.keys(SPEC)

export type Entry = { id: number; slug: string | null; hash: string; fields: Record<string, string>; body?: string[]; bodyLater?: boolean }

export const hashOf = (v: unknown) => createHash('sha1').update(JSON.stringify(v)).digest('hex').slice(0, 10)

/** The English entry for a document, or null when it has nothing to translate. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function entryOf(collection: string, d: Record<string, any>): Entry | null {
  const spec = SPEC[collection]
  const fields: Record<string, string> = {}
  for (const f of spec.texts) if (d[f]) fields[f] = d[f]
  for (const [a, sub] of spec.arrays ?? []) (d[a] ?? []).forEach((row: Record<string, string>, i: number) => row?.[sub] && (fields[`${a}.${i}`] = row[sub]))
  if (spec.seo) for (const f of ['title', 'description']) if (d.seo?.[f]) fields[`seo.${f}`] = d.seo[f]
  const body = spec.rich ? lexicalUnits(d[spec.rich]) : []
  if (!Object.keys(fields).length && !body.length) return null
  return { id: d.id, slug: d.slug ?? null, hash: hashOf({ fields, body }), fields, ...(body.length ? { body } : {}) }
}
