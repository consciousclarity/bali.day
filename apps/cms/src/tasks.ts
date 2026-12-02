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
