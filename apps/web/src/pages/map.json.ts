import type { APIRoute } from 'astro'
import { buildMapData } from '../lib/map-data'

/**
 * Date-aware GeoJSON-ready map payload for /map/ and embedded map widgets.
 * GET /map.json  or  /map.json?date=YYYY-MM-DD  (also localized under /id/map.json, etc.)
 */
export const GET: APIRoute = async ({ url }) => {
  const date = url.searchParams.get('date')
  const payload = await buildMapData(date)
  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=300',
    },
  })
}
