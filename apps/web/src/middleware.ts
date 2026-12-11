import { defineMiddleware } from 'astro:middleware'
import { redirects } from './lib/cms'
import { LISTED, LOCALES, loadStrings, localePath, runWithLocale, splitLocale, type Locale } from './lib/i18n'

/** Old WordPress (TranslatePress) language prefixes we don't serve (the others are real languages now). */
const LANG_PREFIX = /^\/(en|nl|it)(\/|$)/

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

/** Internal links and form targets in a localized page get the language prefix (files and assets excluded). */
const INTERNAL = new RegExp(`(\\s(?:href|action)=")/(?!/|${LOCALES.map((l) => `${l}/`).join('|')}|_astro/|_image|api/)([^"]*)"`, 'g')
const isFile = (p: string) => /\.[a-z0-9]{2,5}(?:[?#]|$)/i.test(p)

async function localizeResponse(res: Response, lang: Locale): Promise<Response> {
  const location = res.headers.get('location')
  if (location?.startsWith('/') && !splitLocale(location).path.startsWith('/' + lang)) {
    const headers = new Headers(res.headers)
    headers.set('location', localePath(location, lang))
    return new Response(res.body, { status: res.status, headers })
  }
  if (!res.headers.get('content-type')?.includes('text/html')) return res
  const html = (await res.text()).replace(INTERNAL, (m, attr: string, rest: string) => (isFile(rest) ? m : `${attr}/${lang}/${rest}"`))
  const headers = new Headers(res.headers)
  headers.delete('content-length')
  return new Response(html, { status: res.status, headers })
}

/**
 * Old URLs first (CMS redirects, old language prefixes and translated WordPress slugs), then the
 * language: /id/... and /fr/... are served by the same pages as English with the language set.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const { lang, path: unprefixed } = splitLocale(context.url.pathname)
  const path = unprefixed.replace(/\/?$/, '/')
  // Old links in a language that isn't offered yet keep going to the English page.
  const to = LISTED.has(lang) ? lang : 'en'
  const map = await redirects()
  const match = map.get(path)
  // Ignore redirects that point back at the same path (would loop).
  if (match && match.to.replace(/\/?$/, '/') !== path) {
    if (match.code === '410') return new Response('Gone', { status: 410 })
    return context.redirect(match.to.startsWith('/') ? localePath(match.to, to) : match.to, Number(match.code) as 301 | 302)
  }

  // /en/, /it/… (languages we don't serve) -> the English page.
  // Also catches /reiseziele/x/ left over from an earlier redirect that kept the translated slug.
  if (LANG_PREFIX.test(path)) {
    const rest = untranslate(path.replace(LANG_PREFIX, '/'))
    const target = map.get(rest)?.to ?? SECTIONS[rest] ?? (rest.startsWith('/organized-tours/') ? '/tours/' : rest)
    return context.redirect(target, 301)
  }
  const english = untranslate(path)
  const section = map.get(english)?.to ?? SECTIONS[english] ?? (english.startsWith('/organized-tours/') ? '/tours/' : undefined)
  if (english !== path || (section && section !== path)) return context.redirect(localePath(section ?? english, to), 301)

  const strings = await loadStrings(lang)
  return runWithLocale(lang, strings, async () => {
    if (lang === 'en') return next()
    context.locals.lang = lang
    const res = await next(new URL(`${unprefixed}${context.url.search}`, context.url))
    return localizeResponse(res, lang)
  })
})
