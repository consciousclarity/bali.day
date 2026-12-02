import { defineMiddleware } from 'astro:middleware'
import { redirects } from './lib/cms'

/** Old WordPress (TranslatePress) language prefixes. */
const LANG_PREFIX = /^\/(en|id|de|fr|es|nl|it|ru|ja|zh|ko)(\/|$)/

/** Old WordPress section URLs that have a direct equivalent. */
const SECTIONS: Record<string, string> = {
  '/organized-tours/': '/tours/',
  '/tour/': '/tours/',
  '/tours-activities/': '/tours/',
  '/destinations/': '/destinations/',
  '/location/': '/destinations/',
  '/events/': '/events/',
  '/calendar/': '/events/',
  '/plan/': '/faq/',
  '/faq/': '/faq/',
}

/** Applies redirects for old URLs before routing: CMS-managed first, then language prefixes. */
export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname.replace(/\/?$/, '/')
  const map = await redirects()
  const match = map.get(path)
  // Ignore redirects that point back at the same path (would loop).
  if (match && match.to.replace(/\/?$/, '/') !== path) {
    if (match.code === '410') return new Response('Gone', { status: 410 })
    return context.redirect(match.to, Number(match.code) as 301 | 302)
  }

  // /en/, /de/tour/x/ … -> same path without the language, then known section mappings.
  if (LANG_PREFIX.test(path)) {
    const rest = path.replace(LANG_PREFIX, '/')
    const target = map.get(rest)?.to ?? SECTIONS[rest] ?? rest
    return context.redirect(target, 301)
  }
  if (SECTIONS[path] && SECTIONS[path] !== path) return context.redirect(SECTIONS[path], 301)

  return next()
})
