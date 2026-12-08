import { defineMiddleware } from 'astro:middleware'
import { redirects } from './lib/cms'

/** Old WordPress (TranslatePress) language prefixes. */
const LANG_PREFIX = /^\/(en|id|de|fr|es|nl|it|ru|ja|zh|ko)(\/|$)/

/** TranslatePress translated the first path segment of two sections (es, de, it, id; fr kept English). */
const TRANSLATED_SECTION: [RegExp, string][] = [
  [/^\/(destinos|reiseziele|destinazioni|destinasi)\//, '/destinations/'],
  [/^\/(excursiones-organizadas|organisierte-touren|visites-organisees|tour-organizzati|tur-terorganisir)\//, '/organized-tours/'],
]
const untranslate = (p: string) => TRANSLATED_SECTION.reduce((acc, [re, en]) => acc.replace(re, en), p)

/** Old WordPress section URLs that have a direct equivalent. */
const SECTIONS: Record<string, string> = {
  '/organized-tours/': '/tours/',
  '/tour/': '/tours/',
  '/tours-activities/': '/tours/',
  '/destinations/': '/destinations/',
  '/location/': '/destinations/',
  '/events/': '/events/',
  '/calendar/': '/events/',
  // Old "Things to do" categories -> new categories (the rest go to the full list).
  '/organized-tours/adventure/': '/tours/?category=adventure',
  '/organized-tours/culture-and-history/': '/tours/?category=culture-temples',
  '/organized-tours/art-architecture/': '/tours/?category=culture-temples',
  '/organized-tours/nature-outdoors/': '/tours/?category=nature-waterfalls',
  '/organized-tours/culinary-gastronomy/': '/tours/?category=food-cooking',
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

  // /en/, /de/reiseziele/x/ … -> the English path without the language, then known section mappings.
  // Also catches /reiseziele/x/ left over from an earlier redirect that kept the translated slug.
  const english = untranslate(path)
  if (LANG_PREFIX.test(path) || english !== path) {
    const rest = untranslate(path.replace(LANG_PREFIX, '/'))
    const target = map.get(rest)?.to ?? SECTIONS[rest] ?? (rest.startsWith('/organized-tours/') ? '/tours/' : rest)
    return context.redirect(target, 301)
  }
  if (SECTIONS[path] && SECTIONS[path] !== path) return context.redirect(SECTIONS[path], 301)
  if (path.startsWith('/organized-tours/')) return context.redirect('/tours/', 301)

  return next()
})
