import type { Payload } from 'payload'
import { COLLECTIONS, entryOf, SPEC, type Entry } from './entries'
import { applyLexicalUnits } from './lexical'
import { files } from './translations'
import { isTarget, TARGETS } from './locales'

const log = (p: Payload, m: string) => p.logger.info(`[i18n import] ${m}`)

/**
 * Load translation files (translations/<locale>/*.json, made by any translator and checked with
 * tools/i18n-check.mts) into the CMS as machine translations. Never overwrites anything a person
 * marked as reviewed; skips entries whose English changed since they were translated.
 * Languages from IMPORT_LOCALES (default: every language that has files).
 */
export async function importTranslations(payload: Payload): Promise<void> {
  const locales = (process.env.IMPORT_LOCALES || TARGETS.join(',')).split(',').map((s) => s.trim()).filter(isTarget)
  for (const locale of locales) {
    const set = files[locale]
    // Interface texts
    const strings = set.strings as Record<string, string>
    if (Object.keys(strings).length) {
      const all = await payload.find({ collection: 'ui-strings', limit: 10_000, depth: 0, locale, fallbackLocale: false, pagination: false })
      let done = 0, kept = 0
      for (const d of all.docs as unknown as { id: number; key: string; text?: string; translation?: string }[]) {
        const text = strings[d.key]
        if (!text) continue
        if (d.translation === 'reviewed') { kept++; continue }
        if (d.text === text) continue
        await payload.update({ collection: 'ui-strings', id: d.id, locale, data: { text, translation: 'machine', sourceChanged: false }, depth: 0 })
        done++
      }
      log(payload, `${locale}: ${done} interface texts imported, ${kept} reviewed kept`)
    }
    // Content
    for (const collection of COLLECTIONS) {
      const entries = (set[collection] ?? []) as Entry[]
      if (!entries.length) continue
      const spec = SPEC[collection]
      let done = 0, stale = 0, reviewed = 0, failed = 0
      for (const t of entries) {
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const en = (await payload.findByID({ collection: collection as 'tours', id: t.id, locale: 'en', fallbackLocale: false, depth: 0 })) as any
          const current = entryOf(collection, en)
          if (!current || current.hash !== t.hash) { stale++; continue }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mine = (await payload.findByID({ collection: collection as 'tours', id: t.id, locale, fallbackLocale: false, depth: 0 })) as any
          if (spec.status && mine.translation === 'reviewed') { reviewed++; continue }
          const data: Record<string, unknown> = {}
          for (const f of spec.texts) if (t.fields[f]) data[f] = t.fields[f]
          for (const [a, sub] of spec.arrays ?? []) {
            const rows = (en[a] ?? []) as Record<string, unknown>[]
            if (rows.length) data[a] = rows.map((_, i) => ({ [sub]: t.fields[`${a}.${i}`] ?? String(rows[i][sub] ?? '') }))
          }
          if (spec.seo && (t.fields['seo.title'] || t.fields['seo.description'])) {
            data.seo = { ...(en.seo ?? {}), title: t.fields['seo.title'] ?? en.seo?.title ?? null, description: t.fields['seo.description'] ?? en.seo?.description ?? null }
          }
          if (spec.rich && t.body?.length) {
            const r = applyLexicalUnits(en[spec.rich], t.body)
            if (r.ok) data[spec.rich] = r.doc
            else payload.logger.warn(`[i18n import] ${collection}/${t.slug}: body structure changed, body skipped`)
          }
          if (spec.status) data.translation = 'machine'
          if (en.slug) data.slug = en.slug // keep the URL
          await payload.update({ collection: collection as 'tours', id: t.id, locale, data: data as never, depth: 0 })
          done++
        } catch (e) {
          failed++
          payload.logger.error(`[i18n import] ${collection}/${t.slug}: ${(e as Error).message}`)
        }
      }
      log(payload, `${locale} ${collection}: ${done} imported, ${stale} skipped (English changed), ${reviewed} reviewed kept, ${failed} failed`)
    }
  }
}
