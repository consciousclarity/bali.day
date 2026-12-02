/**
 * One-way import from the old WordPress site (wp.bali.day) into Payload.
 *
 * - Locations -> destinations (keeps the parent hierarchy), tours -> tours,
 *   featured images -> media, and a redirect from every old URL to the new one.
 * - Idempotent: items are matched on legacy.wpId, so re-running updates instead of duplicating.
 * - Everything is imported as `draft`; publish after review in the admin.
 * - Runs on CMS start when WP_IMPORT=true (see payload.config.ts). Read-only towards WordPress.
 */
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { JSDOM } from 'jsdom'
import type { Payload } from 'payload'

import { REGENCIES } from '../collections/Destinations'
import { slugify } from '../fields'

type WpItem = {
  id: number
  slug: string
  link: string
  status: string
  parent?: number
  title: { rendered: string }
  content?: { rendered: string }
  excerpt?: { rendered: string }
  featured_media?: number
}

type WpMedia = { id: number; source_url: string; mime_type: string; alt_text?: string; title?: { rendered: string } }

const decode = (html: string): string => new JSDOM(`<!doctype html><body>${html}`).window.document.body.textContent?.trim() ?? ''

const firstParagraph = (html: string): string => {
  const doc = new JSDOM(`<!doctype html><body>${html}`).window.document
  const text = doc.querySelector('p')?.textContent?.trim() ?? ''
  return text.length > 300 ? `${text.slice(0, 297).replace(/\s+\S*$/, '')}…` : text
}

/** Rich text made of plain paragraphs, used when HTML conversion produces invalid content. */
const plainBody = (text: string) => ({
  root: {
    type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
    children: text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => ({
        type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textFormat: 0, textStyle: '',
        children: [{ type: 'text', text: p, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
      })),
  },
})

const htmlToText = (html: string): string => {
  const doc = new JSDOM(`<!doctype html><body>${html}`).window.document
  return [...doc.body.querySelectorAll('p,li,h1,h2,h3,h4,h5,h6')].map((el) => el.textContent?.trim() ?? '').filter(Boolean).join('\n\n')
}

/** Old URL path, e.g. https://wp.bali.day/en/tour/x/ -> /en/tour/x/ */
const pathOf = (link: string): string => new URL(link).pathname.replace(/\/?$/, '/')

export async function importWordPress(payload: Payload, baseUrl: string): Promise<void> {
  const base = baseUrl.replace(/\/$/, '')
  const log = (msg: string) => payload.logger.info(`[wp-import] ${msg}`)
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  const toLexical = (html: string) => convertHTMLToLexical({ editorConfig, html, JSDOM })

  async function fetchAll<T>(type: string): Promise<T[]> {
    const out: T[] = []
    for (let page = 1; ; page++) {
      const res = await fetch(`${base}/wp-json/wp/v2/${type}?per_page=100&page=${page}&status=publish&orderby=id&order=asc`)
      if (res.status === 400) break // past the last page
      if (!res.ok) throw new Error(`${type} page ${page}: HTTP ${res.status}`)
      const batch = (await res.json()) as T[]
      out.push(...batch)
      if (batch.length < 100) break
    }
    return out
  }

  async function findByWpId(collection: 'tours' | 'destinations' | 'media', wpId: number) {
    const field = collection === 'media' ? 'wpId' : 'legacy.wpId'
    const found = await payload.find({ collection, where: { [field]: { equals: wpId } }, limit: 1, depth: 0 })
    return found.docs[0] as { id: number } | undefined
  }

  async function importMedia(wpId: number | undefined): Promise<number | undefined> {
    if (!wpId) return undefined
    const existing = await findByWpId('media', wpId)
    if (existing) return existing.id
    try {
      const meta = (await (await fetch(`${base}/wp-json/wp/v2/media/${wpId}`)).json()) as WpMedia
      if (!meta?.source_url || !meta.mime_type?.startsWith('image/')) return undefined
      const res = await fetch(meta.source_url)
      if (!res.ok) return undefined
      const data = Buffer.from(await res.arrayBuffer())
      const name = decodeURIComponent(new URL(meta.source_url).pathname.split('/').pop() || `wp-${wpId}.jpg`)
      const doc = await payload.create({
        collection: 'media',
        data: { alt: meta.alt_text || decode(meta.title?.rendered ?? '') || name, wpId },
        file: { data, mimetype: meta.mime_type, name, size: data.length },
      })
      return doc.id as number
    } catch (error) {
      payload.logger.warn(`[wp-import] media ${wpId} skipped: ${(error as Error).message}`)
      return undefined
    }
  }

  async function upsert(collection: 'tours' | 'destinations', wpId: number, data: Record<string, unknown>): Promise<number> {
    const existing = await findByWpId(collection, wpId)
    if (existing) {
      // Never overwrite editorial decisions (status, edits after import): only refresh legacy info.
      await payload.update({ collection, id: existing.id, data: { legacy: data.legacy } as never })
      return existing.id
    }
    const { bodyText, ...fields } = data
    try {
      const doc = await payload.create({ collection, data: { ...fields, status: 'draft' } as never })
      return doc.id as number
    } catch (error) {
      // Some WordPress HTML (Elementor, shortcodes) converts to rich text Payload rejects.
      // Keep the item with its text as plain paragraphs and flag it for review.
      payload.logger.warn(`[wp-import] ${collection} wp#${wpId}: ${(error as Error).message}; body imported as plain text`)
      const doc = await payload.create({
        collection,
        data: { ...fields, body: plainBody(String(bodyText ?? '')), status: 'draft' } as never,
      })
      return doc.id as number
    }
  }

  async function redirect(from: string, to: string) {
    for (const path of new Set([from, from.replace(/^\/en\//, '/')])) {
      if (path === to) continue // same URL on both sites: no redirect needed
      const found = await payload.find({ collection: 'redirects', where: { from: { equals: path } }, limit: 1, depth: 0 })
      if (!found.docs.length) await payload.create({ collection: 'redirects', data: { from: path, to, code: '301' } })
    }
  }

  // --- Locations -> destinations (parents first, so children can link to them) ---
  const locations = await fetchAll<WpItem>('location')
  log(`${locations.length} locations`)
  const wpToDestination = new Map<number, number>()
  const usedSlugs = new Set<string>()
  const ordered = [...locations].sort((a, b) => Number(Boolean(a.parent)) - Number(Boolean(b.parent)))
  for (const loc of ordered) {
    const title = decode(loc.title.rendered)
    let slug = slugify(loc.slug)
    if (usedSlugs.has(slug)) slug = slugify(`${slug}-${loc.id}`)
    usedSlugs.add(slug)
    const html = loc.content?.rendered ?? ''
    const regency = (REGENCIES as readonly string[]).find((r) => slug === r || slug.startsWith(`${r}-`))
    const id = await upsert('destinations', loc.id, {
      title,
      slug,
      regency,
      parent: loc.parent ? wpToDestination.get(loc.parent) : undefined,
      excerpt: firstParagraph(html) || undefined,
      body: html ? toLexical(html) : undefined,
      bodyText: htmlToText(html),
      heroImage: await importMedia(loc.featured_media),
      legacy: { wpId: loc.id, url: loc.link },
    })
    wpToDestination.set(loc.id, id)
    await redirect(pathOf(loc.link), `/destinations/${slug}/`)
  }

  // --- Tours ---
  const tours = await fetchAll<WpItem>('tour')
  log(`${tours.length} tours`)
  let failed = 0
  for (const tour of tours) {
    try {
      await importTour(tour)
    } catch (error) {
      failed++
      payload.logger.error(`[wp-import] tour wp#${tour.id} (${tour.slug}) skipped: ${(error as Error).message}`)
    }
  }
  if (failed) log(`${failed} tours skipped, see errors above`)

  async function importTour(tour: WpItem) {
    const html = tour.content?.rendered ?? ''
    const slug = slugify(tour.slug)
    await upsert('tours', tour.id, {
      title: decode(tour.title.rendered),
      slug,
      excerpt: firstParagraph(html) || undefined,
      body: html ? toLexical(html) : undefined,
      bodyText: htmlToText(html),
      heroImage: await importMedia(tour.featured_media),
      legacy: { wpId: tour.id, url: tour.link },
    })
    await redirect(pathOf(tour.link), `/tours/${slug}/`)
  }

  log('done — everything was imported as draft; review and publish in the admin')
}
