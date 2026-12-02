import path from 'node:path'
import fs from 'node:fs'
import type { Payload } from 'payload'

/**
 * One-off maintenance tasks, run on CMS start when CMS_TASKS lists them (comma-separated).
 * Each task is idempotent; remove it from CMS_TASKS after it has run.
 */
const tasks: Record<string, (payload: Payload) => Promise<void>> = {
  /** Publish every top-level destination (the regencies; towns keep their status). */
  'publish-regencies': async (payload) => {
    const result = await payload.update({
      collection: 'destinations',
      where: { and: [{ parent: { exists: false } }, { status: { not_equals: 'published' } }] },
      data: { status: 'published' },
      depth: 0,
    })
    const titles = result.docs.map((d) => (d as { title?: string }).title).join(', ')
    payload.logger.info(`[task publish-regencies] published ${result.docs.length}: ${titles}`)
    for (const e of result.errors) payload.logger.error(`[task publish-regencies] ${e.id}: ${e.message}`)
  },

  /**
   * Re-create every image's sizes from its stored file, so all sizes are WebP and the new sizes
   * (cardLarge, wide) exist. Runs in the background so the CMS starts and passes its health check.
   */
  'regenerate-images': async (payload) => {
    const upload = payload.collections.media.config.upload as { staticDir: string }
    const dir = path.isAbsolute(upload.staticDir) ? upload.staticDir : path.resolve(process.cwd(), upload.staticDir)
    void (async () => {
      const all = await payload.find({ collection: 'media', limit: 1000, depth: 0, pagination: false })
      let done = 0
      for (const doc of all.docs as { id: number; filename?: string }[]) {
        const file = doc.filename && path.join(dir, doc.filename)
        if (!file || !fs.existsSync(file)) {
          payload.logger.warn(`[task regenerate-images] missing file for media ${doc.id}`)
          continue
        }
        try {
          await payload.update({ collection: 'media', id: doc.id, data: {}, filePath: file, overwriteExistingFiles: true, depth: 0 })
          done++
        } catch (error) {
          payload.logger.error(`[task regenerate-images] ${doc.id}: ${(error as Error).message}`)
        }
      }
      payload.logger.info(`[task regenerate-images] regenerated ${done} of ${all.docs.length}`)
    })()
  },

  /**
   * Hide test, duplicate and placeholder tours from the WordPress import (back to draft, nothing
   * deleted) with a 301 to the closest real tour, and mark the curated tours as featured.
   */
  'curate-tours': async (payload) => {
    const hide: Record<string, string> = {
      '7-days-guided-tour-in-bali': '/tours/7-day-ultimate-bali-complete-island-immersion/',
      '5-days-private-tour-of-bali': '/tours/5-day-bali-complete-tour-temples-beaches-volcano-views/',
      'best-of-bali-ubud-to-kintamani': '/tours/arts-of-ubud-kintamani-volcano-gaze-bali-paradise-holiday/',
      'bali-highlights-tour': '/tours/3-day-bali-highlights-ubud-temples-beaches/',
      'wild-bali-side-tour': '/tours/',
      'snorkeling-tour-1': '/tours/menjangan-island-snorkeling-day-trip/',
      'snorkeling-tour-2': '/tours/menjangan-island-snorkeling-day-trip/',
      'scuba-diving-tour-1': '/tours/?category=beaches-islands',
      'scuba-diving-tour-2': '/tours/?category=beaches-islands',
      'surfing-tour-1': '/tours/seminyak-beach-guided-surf-lesson/',
      'surfing-tour-2': '/tours/seminyak-beach-guided-surf-lesson/',
      'windsurfing-tour-2': '/tours/thursday-windsurfing-lessons-in-uluwatu/',
      'parasailing-tour-2': '/tours/monday-parasailing/',
      'abc-hiking-tour': '/tours/mount-batur-sunrise-trekking-tour/',
      '7-day-tour-with-bali-paradise-holiday': '/tours/7-day-ultimate-bali-complete-island-immersion/',
      'bali-seasonal-events-limited-time-experiences': '/events/',
      'bali-mondays-weekly-events-happenings': '/events/',
      'bali-one-time-events-festivals-ceremonies-special-occasions': '/events/',
    }
    // Only tours whose photo actually shows the place (several generated images are wrong).
    const featured = [
      'mount-batur-sunrise-trekking-tour',
      'tirta-empul-holy-water-temple-purification-experience',
      'sekumpul-waterfall-guided-trekking-adventure',
      'tegalalang-rice-terrace-cultural-walking-tour',
      'menjangan-island-snorkeling-day-trip',
      'campuhan-ridge-walk-scenic-trekking-tour',
      'jatiluwih-rice-terraces-guided-e-bike-cycling-tour',
      'paon-bali-cooking-class-in-ubud',
    ]
    const hidden = await payload.update({ collection: 'tours', where: { slug: { in: Object.keys(hide) } }, data: { status: 'draft' }, depth: 0 })
    payload.logger.info(`[task curate-tours] hid ${hidden.docs.length} tours`)
    let added = 0
    for (const [slug, to] of Object.entries(hide)) {
      const from = `/tours/${slug}/`
      const exists = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1, depth: 0 })
      if (exists.docs.length) continue
      await payload.create({ collection: 'redirects', data: { from, to, code: '301' } })
      added++
    }
    payload.logger.info(`[task curate-tours] added ${added} redirects`)
    await payload.update({ collection: 'tours', where: { featured: { equals: true } }, data: { featured: false }, depth: 0 })
    const feat = await payload.update({ collection: 'tours', where: { slug: { in: featured } }, data: { featured: true }, depth: 0 })
    payload.logger.info(`[task curate-tours] featured ${feat.docs.length} tours`)
    // House style: no em-dashes in titles.
    const dashed = await payload.find({ collection: 'events', where: { title: { like: '—' } }, limit: 100, depth: 0 })
    for (const e of dashed.docs as { id: number; title: string }[]) {
      await payload.update({ collection: 'events', id: e.id, data: { title: e.title.replace(/\s*—\s*/g, ': ') }, depth: 0 })
    }
  },
}

export async function runTasks(payload: Payload, list: string | undefined): Promise<void> {
  for (const name of (list ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const task = tasks[name]
    if (!task) {
      payload.logger.warn(`[task] unknown task "${name}"`)
      continue
    }
    try {
      await task(payload)
    } catch (error) {
      payload.logger.error(`[task ${name}] failed: ${(error as Error).message}`)
    }
  }
}
