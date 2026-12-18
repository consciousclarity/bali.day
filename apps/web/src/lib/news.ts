/**
 * Bali news headlines for "Today in Bali". The CMS fetches them every half hour from Bali
 * news feeds and keeps only the headline, link, source and time; the stories stay on the
 * publishers' sites. Editors can hide a headline in the CMS.
 */
import { emptyList, list, safe } from './cms'
import { currentLocale } from './i18n'

export type NewsTopic =
  | 'weather' | 'roads' | 'transport' | 'immigration' | 'rules' | 'culture'
  | 'events' | 'services' | 'holidays' | 'health' | 'safety' | 'other'

export type NewsItem = {
  id: number
  title: string
  url: string
  source: string
  lang: 'en' | 'id'
  topic: NewsTopic
  publishedAt: string
}

const WINDOW_H = 48
const SHOW = 8
const MIN_IN_LANGUAGE = 4

let cache: { at: number; docs: NewsItem[] } | undefined

async function recent(): Promise<NewsItem[]> {
  if (cache && Date.now() - cache.at < 5 * 60_000) return cache.docs
  const since = new Date(Date.now() - WINDOW_H * 3_600_000).toISOString()
  const res = await safe(
    list<NewsItem>('news', { 'where[status][equals]': undefined, 'where[publishedAt][greater_than]': since, sort: '-publishedAt', limit: 60, depth: 0, locale: undefined }),
    emptyList<NewsItem>(),
  )
  cache = { at: Date.now(), docs: res.docs }
  return res.docs
}

/**
 * The latest headlines for the page's language: Indonesian and English on the Indonesian
 * site; English elsewhere, topped up with Indonesian headlines when there are few in English.
 * Never more than two from one topic, so one story told by every outlet does not fill the list.
 */
export async function latestNews(): Promise<NewsItem[]> {
  const docs = await recent()
  const lang = currentLocale()
  const ordered = lang === 'id'
    ? docs
    : [...docs.filter((d) => d.lang === 'en'), ...(docs.filter((d) => d.lang === 'en').length < MIN_IN_LANGUAGE ? docs.filter((d) => d.lang !== 'en') : [])]
  const perTopic = new Map<string, number>()
  const seen = new Set<string>()
  const out: NewsItem[] = []
  for (const d of ordered) {
    const key = d.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    if (seen.has(key)) continue
    const n = perTopic.get(d.topic) ?? 0
    if (n >= 2) continue
    seen.add(key)
    perTopic.set(d.topic, n + 1)
    out.push(d)
    if (out.length >= SHOW) break
  }
  return lang === 'id' ? out : out.sort((a, b) => (a.lang === b.lang ? b.publishedAt.localeCompare(a.publishedAt) : a.lang === 'en' ? -1 : 1))
}
