import type { Payload } from 'payload'
import { BALI_PLACES, EXCLUDE, FEEDS, TOPICS, type Feed, type Topic } from './feeds'

/**
 * Fetches the Bali news feeds, keeps headlines that match a topic, and stores the new ones
 * in the "news" collection. Existing headlines are never changed, so a headline an editor
 * has hidden stays hidden. Runs every half hour while the CMS is up (see startNewsFetcher).
 */

const EVERY = 30 * 60_000
const KEEP_DAYS = 14
const MAX_AGE_DAYS = 3 // ignore older items still sitting in a feed
const TIMEOUT = 15_000

export type Headline = { title: string; url: string; publishedAt: string; source: string; lang: 'en' | 'id'; topic: Topic }

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' }

export function decode(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim()
}

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'))
  return m ? decode(m[1]) : ''
}

/** The items of an RSS 2.0 or Atom feed: title, link and date. */
export function parseFeed(xml: string): { title: string; url: string; date: string }[] {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? []
  return items.map((it) => {
    let url = tag(it, 'link')
    if (!url) url = it.match(/<link[^>]*href="([^"]+)"/i)?.[1] ?? ''
    if (!url) url = tag(it, 'guid')
    const date = tag(it, 'pubDate') || tag(it, 'published') || tag(it, 'updated') || tag(it, 'dc:date')
    return { title: tag(it, 'title'), url: url.trim(), date }
  })
}

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const words = (list: string[]) => new RegExp(`(?:^|[^\\p{L}\\p{N}])(?:${list.map(escape).join('|')})(?=$|[^\\p{L}\\p{N}])`, 'iu')
const EXCLUDED = words(EXCLUDE)
const IN_BALI = words(BALI_PLACES)
const TOPIC_RES = TOPICS.map(([t, list]) => [t, words(list)] as const)

/**
 * The topic of a headline, or null when it should stay off the site (see feeds.ts).
 * Indonesian outlets carry national news too, so their headlines must name a place in
 * Bali, except holidays and opening times.
 */
export function topicOf(title: string, lang: 'en' | 'id' = 'en'): Topic | null {
  if (EXCLUDED.test(title)) return null
  for (const [t, re] of TOPIC_RES) {
    if (!re.test(title)) continue
    if (lang === 'id' && t !== 'holidays' && !IN_BALI.test(title)) return null
    return t
  }
  return null
}

/** Links to a story without tracking parameters, so the same story is stored once. */
export function cleanUrl(url: string): string | null {
  try {
    const u = new URL(url)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid)/i.test(k)) u.searchParams.delete(k)
    u.hash = ''
    return u.toString()
  } catch {
    return null
  }
}

export async function readFeed(feed: Feed, now = Date.now()): Promise<Headline[]> {
  const res = await fetch(feed.url, { signal: AbortSignal.timeout(TIMEOUT), headers: { 'user-agent': 'bali.day news headlines (+https://bali.day/today/)', accept: 'application/rss+xml, application/xml, text/xml' } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const out: Headline[] = []
  for (const item of parseFeed(await res.text()).slice(0, 60)) {
    const url = cleanUrl(item.url)
    const at = Date.parse(item.date)
    if (!item.title || !url || Number.isNaN(at)) continue
    if (at > now + 3_600_000 || now - at > MAX_AGE_DAYS * 86_400_000) continue
    const topic = topicOf(item.title, feed.lang)
    if (!topic) continue
    out.push({ title: item.title.slice(0, 300), url, publishedAt: new Date(at).toISOString(), source: feed.source, lang: feed.lang, topic })
  }
  return out
}

export async function fetchNews(payload: Payload): Promise<void> {
  const log = (m: string) => payload.logger.info(`[news] ${m}`)
  const found: Headline[] = []
  const report: string[] = []
  for (const feed of FEEDS) {
    try {
      const items = await readFeed(feed)
      found.push(...items)
      report.push(`${feed.source} ${items.length}`)
    } catch (e) {
      report.push(`${feed.source} failed (${(e as Error).message})`)
    }
  }
  let added = 0
  if (found.length) {
    const urls = [...new Set(found.map((h) => h.url))]
    const existing = await payload.find({ collection: 'news', where: { url: { in: urls } }, limit: urls.length, depth: 0, overrideAccess: true, select: { url: true } })
    const known = new Set(existing.docs.map((d) => (d as { url: string }).url))
    for (const h of found) {
      if (known.has(h.url)) continue
      known.add(h.url)
      try {
        await payload.create({ collection: 'news', data: { ...h, hidden: false }, depth: 0, overrideAccess: true })
        added++
      } catch (e) {
        payload.logger.warn(`[news] could not store ${h.url}: ${(e as Error).message}`)
      }
    }
  }
  // Recheck recent headlines against the current rules, so a tightened filter applies at once.
  let dropped = 0
  const recent = await payload.find({ collection: 'news', where: { and: [{ hidden: { not_equals: true } }, { publishedAt: { greater_than: new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString() } }] }, limit: 500, depth: 0, overrideAccess: true, select: { title: true, lang: true, topic: true } })
  for (const d of recent.docs as { id: number; title: string; lang: 'en' | 'id'; topic: string }[]) {
    const topic = topicOf(d.title, d.lang)
    if (topic === d.topic) continue
    if (topic) await payload.update({ collection: 'news', id: d.id, data: { topic }, depth: 0, overrideAccess: true })
    else { await payload.delete({ collection: 'news', id: d.id, depth: 0, overrideAccess: true }); dropped++ }
  }
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString()
  const old = await payload.delete({ collection: 'news', where: { publishedAt: { less_than: cutoff } }, depth: 0, overrideAccess: true })
  log(`${report.join(', ')}; ${added} new, ${dropped} no longer match, ${old.docs.length} removed`)
}

let timer: ReturnType<typeof setInterval> | undefined

/** Fetch once shortly after start, then every half hour. NEWS_FETCH=off turns it off. */
export function startNewsFetcher(payload: Payload): void {
  const on = process.env.NEWS_FETCH ? process.env.NEWS_FETCH === 'on' : process.env.NODE_ENV === 'production'
  if (!on || timer) return
  const run = () => fetchNews(payload).catch((e) => payload.logger.error(`[news] failed: ${(e as Error).message}`))
  setTimeout(run, 20_000).unref?.()
  timer = setInterval(run, EVERY)
  timer.unref?.()
}
