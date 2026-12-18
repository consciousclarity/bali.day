import type { Payload } from 'payload'
import { slugify } from '../../fields'
import beach from './beach.json'
import mall from './mall.json'
import market from './market.json'
import park from './park.json'
import playground from './playground.json'
import square from './square.json'
import waterfall from './waterfall.json'

/**
 * Place facts prepared from OpenStreetMap (see docs/places-handoff.md and tools/places-check.mts).
 * The "import-places" task creates new places and refreshes the facts of existing ones, matched by
 * osmRef. It never touches what editors write: excerpt, body, feeNote, safety, sources, images,
 * and it never clears market days, hours or tags that an editor filled in.
 */
export type StagedPlace = {
  osm: string
  name: string
  type: 'beach' | 'market' | 'mall' | 'playground' | 'park' | 'square' | 'waterfall'
  lat: number
  lng: number
  destination?: string | null
  area?: string | null
  address?: string | null
  openingHours?: string | null
  website?: string | null
  wikidata?: string | null
  marketDay?: string[]
  marketHours?: string | null
  facilities?: string[]
  goodFor?: string[]
}

export const STAGED: StagedPlace[] = [beach, market, mall, playground, park, square, waterfall].flat() as StagedPlace[]

export async function importPlaces(payload: Payload): Promise<void> {
  const dests = await payload.find({ collection: 'destinations', limit: 1000, depth: 0, pagination: false })
  const destId = new Map(dests.docs.map((d) => [d.slug as string, d.id]))
  const existing = await payload.find({ collection: 'places', limit: 100000, depth: 0, pagination: false, overrideAccess: true })
  const byOsm = new Map(existing.docs.filter((d) => d.osmRef).map((d) => [d.osmRef as string, d]))
  const slugs = new Set(existing.docs.map((d) => d.slug as string))
  let created = 0, updated = 0, failed = 0
  for (const p of STAGED) {
    const facts = {
      name: p.name,
      type: p.type,
      destination: p.destination ? destId.get(p.destination) ?? null : null,
      area: p.area ?? null,
      address: p.address ?? null,
      geo: { lat: p.lat, lng: p.lng },
      osmRef: p.osm,
      wikidata: p.wikidata ?? null,
      openingHours: p.openingHours ?? null,
      website: p.website ?? null,
      marketDay: p.type === 'market' ? p.marketDay ?? [] : [],
      marketHours: p.type === 'market' ? p.marketHours ?? null : null,
      facilities: p.facilities ?? [],
      goodFor: p.goodFor ?? [],
    }
    try {
      const doc = byOsm.get(p.osm)
      if (doc) {
        // Refresh OSM facts, but never wipe what an editor added: an empty staged list keeps the
        // CMS value, and facilities / good-for are merged rather than replaced.
        const keep = (staged: string[] | undefined | null, current: unknown) =>
          [...new Set([...((current as string[] | null) ?? []), ...(staged ?? [])])]
        const update = {
          ...facts,
          marketDay: (p.marketDay ?? []).length ? p.marketDay : (doc.marketDay ?? []),
          marketHours: p.marketHours ?? doc.marketHours ?? null,
          facilities: keep(p.facilities, doc.facilities),
          goodFor: keep(p.goodFor, doc.goodFor),
          openingHours: p.openingHours ?? doc.openingHours ?? null,
          website: p.website ?? doc.website ?? null,
          wikidata: p.wikidata ?? doc.wikidata ?? null,
          address: p.address ?? doc.address ?? null,
        }
        await payload.update({ collection: 'places', id: doc.id, locale: 'en', depth: 0, overrideAccess: true, data: update as never })
        updated++
      } else {
        // A readable, unique slug: the name, then the area if the name is taken.
        let slug = slugify(p.name)
        if (slugs.has(slug) && p.area) slug = slugify(`${p.name} ${p.area.split(',')[0]}`)
        if (slugs.has(slug)) slug = `${slug}-${slugify(p.osm)}`
        slugs.add(slug)
        await payload.create({ collection: 'places', locale: 'en', depth: 0, overrideAccess: true, data: { ...facts, slug, status: 'published' } as never })
        created++
      }
    } catch (e) {
      failed++
      payload.logger.error(`[task import-places] ${p.osm} ${p.name}: ${(e as Error).message}`)
    }
  }
  payload.logger.info(`[task import-places] ${created} created, ${updated} refreshed, ${failed} failed`)
}

/**
 * Written guides and verified market days (seed/places/editorial.ts). Idempotent: matches places by
 * osmRef, fills only fields that are still empty in the CMS, never creates or deletes places.
 * Runs only when CMS_TASKS includes "seed-place-guides".
 */
export async function seedPlaceGuides(payload: Payload): Promise<void> {
  const { PLACE_EDITORIAL, EDITORIAL_CHECKED } = await import('./editorial')
  const { markdownToLexical } = await import('../markdown')
  const empty = (v: unknown) => v == null || v === '' || (Array.isArray(v) && v.length === 0)
  const hasText = (v: unknown) => Boolean(v && JSON.stringify(v).includes('"text"'))
  let guides = 0, marketDays = 0, untouched = 0, missing = 0
  for (const e of PLACE_EDITORIAL) {
    const found = await payload.find({ collection: 'places', where: { osmRef: { equals: e.osm } }, limit: 1, depth: 0, locale: 'en', fallbackLocale: false as never, overrideAccess: true })
    const doc = found.docs[0] as unknown as Record<string, unknown> | undefined
    if (!doc) { missing++; payload.logger.warn(`[task seed-place-guides] no place with osmRef ${e.osm} (${e.name})`); continue }
    const data: Record<string, unknown> = {}
    if (e.body && !hasText(doc.body)) {
      data.body = markdownToLexical(e.body)
      if (empty(doc.safety) && e.safety) data.safety = e.safety
      guides++
    }
    // The excerpt also stands on its own for a Tier 3 fact card, so it is filled in either way.
    if (empty(doc.excerpt) && e.excerpt) data.excerpt = e.excerpt
    const seo = (doc.seo ?? {}) as Record<string, unknown>
    if (empty(seo.description) && e.excerpt) data.seo = { ...seo, description: e.excerpt }
    if (empty(doc.lastChecked)) data.lastChecked = e.checkedAt ?? EDITORIAL_CHECKED
    if (e.sources?.length && empty(doc.sources)) data.sources = e.sources
    if (e.goodFor?.length) {
      const merged = [...new Set([...((doc.goodFor as string[] | null) ?? []), ...e.goodFor])]
      if (merged.length !== ((doc.goodFor as string[] | null) ?? []).length) data.goodFor = merged
    }
    if (e.marketDay?.length && empty(doc.marketDay)) { data.marketDay = e.marketDay; marketDays++ }
    if (!Object.keys(data).length) { untouched++; continue }
    await payload.update({ collection: 'places', id: doc.id as number, locale: 'en', depth: 0, overrideAccess: true, data: data as never })
  }
  payload.logger.info(`[task seed-place-guides] ${guides} guides written, ${marketDays} market days set, ${untouched} already filled (left as edited), ${missing} not found`)
}
