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
 * osmRef. It never touches what editors write: excerpt, body, feeNote, safety, sources, images.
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
        await payload.update({ collection: 'places', id: doc.id, locale: 'en', depth: 0, overrideAccess: true, data: facts as never })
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
