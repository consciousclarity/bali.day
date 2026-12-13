/**
 * Thin client for the Payload REST API.
 * Every request asks for published content only; drafts never reach the site.
 */
import { currentLocale } from './i18n'

const CMS_URL = (process.env.CMS_URL || import.meta.env.CMS_URL || 'http://localhost:3001').replace(/\/$/, '')
/** Browser-facing CMS origin for images (CMS_URL may be an internal Docker hostname). */
const PUBLIC_CMS_URL = (process.env.PUBLIC_CMS_URL || CMS_URL).replace(/\/$/, '')

export type Media = {
  id: number
  alt?: string
  url?: string
  sizes?: Record<string, { url?: string; width?: number; height?: number }>
}

export type Destination = {
  id: number
  title: string
  slug: string
  regency?: string
  parent?: Destination | number | null
  excerpt?: string
  body?: unknown
  heroImage?: Media | null
  geo?: { lat?: number; lng?: number }
  seo?: { title?: string; description?: string; noindex?: boolean }
}

export type Tour = {
  id: number
  title: string
  slug: string
  featured?: boolean
  excerpt?: string
  body?: unknown
  highlights?: { text: string }[]
  heroImage?: Media | null
  destination?: Destination | number | null
  categories?: ({ id: number; title: string; slug: string } | number)[] | null
  durationHours?: number
  pickupTime?: string
  price?: { from?: number; currency?: string }
  booking?: { provider?: string; url?: string }
  geo?: { lat?: number | null; lng?: number | null } | null
  seo?: { title?: string; description?: string; noindex?: boolean }
}

export type CmsEvent = {
  id: number
  title: string
  slug: string
  type?: string
  startDate: string
  endDate?: string
  allDay?: boolean
  /** false while only the usual month is known. */
  datesConfirmed?: boolean | null
  balinese?: { wuku?: string; sasih?: string }
  venue?: string
  excerpt?: string
  body?: unknown
  heroImage?: Media | null
  destination?: Destination | number | null
  relatedTours?: (Tour | number)[] | null
  externalUrl?: string | null
  geo?: { lat?: number | null; lng?: number | null } | null
}

export type Temple = {
  id: number
  name: string
  slug: string
  kind?: 'sad-kahyangan' | 'kahyangan-jagat' | 'sea' | 'water' | 'royal' | 'village' | 'other' | null
  destination?: Destination | number | null
  village?: string | null
  odalan: {
    ceremony?: string | null
    system: 'pawukon' | 'saka'
    wuku?: string | null
    saptawara?: string | null
    pancawara?: string | null
    sasih?: string | null
    moon?: 'purnama' | 'tilem' | null
    days?: number | null
  }
  visitors?: 'welcome' | 'outer' | 'closed' | null
  visitorNote?: string | null
  excerpt?: string | null
  body?: unknown
  heroImage?: Media | null
  confidence?: 'confirmed' | 'single' | null
  sources?: { label: string; url?: string | null }[] | null
  geo?: { lat?: number | null; lng?: number | null } | null
  seo?: Tour['seo']
}

export type Notice = {
  id: number
  title: string
  kind: 'road' | 'temple' | 'traffic' | 'transport' | 'nature' | 'other'
  severity: 'info' | 'important' | 'urgent'
  startsAt: string
  endsAt: string
  area?: string | null
  destination?: Destination | number | null
  temple?: Temple | number | null
  details?: string | null
  sourceLabel: string
  sourceUrl?: string | null
  geo?: { lat?: number | null; lng?: number | null } | null
}

/** Per-language translation state (see the CMS); empty = not translated. */
export type Translation = 'machine' | 'reviewed' | null | undefined

export type Faq = { id: number; question: string; answer: unknown; topic?: string }
export type Page = {
  id: number; title: string; slug: string; body?: unknown; seo?: Tour['seo']
  section?: 'living' | null; order?: number | null; excerpt?: string | null; lastChecked?: string | null
  sources?: { label: string; url?: string | null }[] | null; translation?: Translation
}
export type Redirect = { from: string; to: string; code: '301' | '302' | '410' }

type List<T> = { docs: T[]; totalDocs: number; page: number; totalPages: number }

type Query = Record<string, string | number | boolean | undefined>

async function request<T>(path: string, query: Query = {}): Promise<T> {
  const url = new URL(`${CMS_URL}/api/${path}`)
  // Ask for the page's language; anything not translated yet comes back in English.
  const lang = currentLocale()
  if (lang !== 'en' && !('locale' in query)) {
    url.searchParams.set('locale', lang)
    url.searchParams.set('fallback-locale', 'en')
  }
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) url.searchParams.set(key, String(value))
  }
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`CMS ${res.status} for ${url.pathname}`)
  return (await res.json()) as T
}

const published = { 'where[status][equals]': 'published' }

export async function list<T>(collection: string, query: Query = {}): Promise<List<T>> {
  return request<List<T>>(collection, { depth: 1, limit: 50, ...published, ...query })
}

export async function bySlug<T>(collection: string, slug: string, query: Query = {}): Promise<T | null> {
  const result = await list<T>(collection, { 'where[slug][equals]': slug, limit: 1, depth: 2, ...query })
  return result.docs[0] ?? null
}

/** Never let a CMS outage take the whole page down; render with what we have. */
export async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise
  } catch (error) {
    console.error(error)
    return fallback
  }
}

export const emptyList = <T>(): List<T> => ({ docs: [], totalDocs: 0, page: 1, totalPages: 0 })

export type ImageSize = 'thumb' | 'card' | 'cardLarge' | 'wide' | 'hero'

export function imageUrl(media: Media | null | undefined, size: ImageSize = 'card'): string | undefined {
  if (!media) return undefined
  const path = media.sizes?.[size]?.url || media.url
  if (!path) return undefined
  return path.startsWith('http') ? path : `${PUBLIC_CMS_URL}${path}`
}

/** srcset for a 4:3 crop (cards) or the uncropped photo (heroes), from the sizes that exist. */
export function imageSrcset(media: Media | null | undefined, shape: 'crop' | 'full'): string | undefined {
  if (!media?.sizes) return undefined
  const names: ImageSize[] = shape === 'crop' ? ['thumb', 'card', 'cardLarge'] : ['wide', 'hero']
  const abs = (u: string) => (u.startsWith('http') ? u : `${PUBLIC_CMS_URL}${u}`)
  const parts = names
    .map((n) => media.sizes?.[n])
    .filter((s): s is { url: string; width: number } => Boolean(s?.url && s.width))
    .map((s) => `${abs(s.url)} ${s.width}w`)
  return parts.length ? parts.join(', ') : undefined
}

let redirectCache: { at: number; map: Map<string, Redirect> } | null = null

/** Old WordPress URLs -> new URLs, refreshed every 5 minutes. */
export async function redirects(): Promise<Map<string, Redirect>> {
  if (redirectCache && Date.now() - redirectCache.at < 5 * 60 * 1000) return redirectCache.map
  const map = new Map<string, Redirect>()
  try {
    const result = await request<List<Redirect>>('redirects', { limit: 5000, depth: 0 })
    for (const r of result.docs) map.set(r.from.replace(/\/?$/, '/'), r)
  } catch (error) {
    console.error(error)
    if (redirectCache) return redirectCache.map
  }
  redirectCache = { at: Date.now(), map }
  return map
}
