import type { APIRoute } from 'astro'
import { list } from '../lib/cms'
import { ALL_HOLY_DAYS } from '../lib/balinese'
import { getPlaces, isGuide, placeHref, TYPE_ORDER, TYPES } from '../lib/places'

type Doc = { slug: string; updatedAt?: string; section?: string | null }

const sections: [collection: string, prefix: string][] = [
  ['temples', '/temples/'],
  ['tours', '/tours/'],
  ['destinations', '/destinations/'],
  ['events', '/events/'],
  ['pages', '/'],
]

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** Published content only; regenerated on every request (cached for an hour by clients). */
export const GET: APIRoute = async ({ site }) => {
  const base = (site?.toString() ?? 'https://bali.day/').replace(/\/$/, '')
  const urls: { loc: string; lastmod?: string }[] = ['/', '/map/', '/tours/', '/destinations/', '/events/', '/events/balinese-calendar/', '/temples/', '/today/', '/events/dewasa-ayu/', '/plan/', '/faq/', '/living/', '/living/holidays/', '/living/prayer-times/', '/living/otonan/', ...ALL_HOLY_DAYS.map((h) => `/events/balinese-calendar/${h.slug}/`)].map((p) => ({ loc: base + p }))

  for (const [collection, prefix] of sections) {
    try {
      for (let page = 1; ; page++) {
        const result = await list<Doc>(collection, { limit: 500, page, depth: 0 })
        for (const doc of result.docs) {
          const p = collection === 'pages' && doc.section === 'living' ? '/living/' : prefix
          urls.push({ loc: `${base}${p}${doc.slug}/`, lastmod: doc.updatedAt })
        }
        if (page >= result.totalPages) break
      }
    } catch (error) {
      console.error(error)
    }
  }

  // Places: the overview and type pages once there are places; only places with a written guide.
  const { places } = await getPlaces()
  if (places.length) {
    urls.push({ loc: `${base}/places/` })
    for (const k of TYPE_ORDER) if (places.some((p) => p.type === k)) urls.push({ loc: `${base}/places/${TYPES[k]().path}/` })
    for (const p of places.filter(isGuide)) urls.push({ loc: base + placeHref(p), lastmod: p.updatedAt })
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escape(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
