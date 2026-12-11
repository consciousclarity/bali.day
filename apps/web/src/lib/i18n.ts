/**
 * Languages. English is the source and lives at the root (/tours/); Indonesian and French live
 * under their own prefix (/id/, /fr/, /zh/ …). The middleware sets the language for each request; pages call t() for
 * interface text and the CMS client asks for the same language automatically.
 *
 * Interface text: t('key', 'English') in code. `npm run i18n:extract` collects every key into the
 * CMS (collection "Interface texts"), where DeepL fills the translations and reviewers correct them.
 */
import { AsyncLocalStorage } from 'node:async_hooks'

export const LOCALES = ['en', 'id', 'fr', 'zh', 'ko', 'ja', 'de', 'ru', 'es'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'
export const LOCALE_LABEL: Record<Locale, string> = {
  en: 'English', id: 'Bahasa Indonesia', fr: 'Français', zh: '中文', ko: '한국어', ja: '日本語', de: 'Deutsch', ru: 'Русский', es: 'Español',
}
export const LOCALE_SHORT: Record<Locale, string> = { en: 'EN', id: 'ID', fr: 'FR', zh: '中文', ko: '한국어', ja: '日本語', de: 'DE', ru: 'RU', es: 'ES' }
const INTL: Record<Locale, string> = { en: 'en-GB', id: 'id-ID', fr: 'fr-FR', zh: 'zh-CN', ko: 'ko-KR', ja: 'ja-JP', de: 'de-DE', ru: 'ru-RU', es: 'es-ES' }
/** hreflang / lang attribute values (Chinese is Simplified). */
export const HREFLANG: Record<Locale, string> = { en: 'en', id: 'id', fr: 'fr', zh: 'zh-Hans', ko: 'ko', ja: 'ja', de: 'de', ru: 'ru', es: 'es' }
export const OG_LOCALE: Record<Locale, string> = { en: 'en_GB', id: 'id_ID', fr: 'fr_FR', zh: 'zh_CN', ko: 'ko_KR', ja: 'ja_JP', de: 'de_DE', ru: 'ru_RU', es: 'es_ES' }

/**
 * Languages offered in the language menu: LISTED_LOCALES on the server (default "en,id").
 * The others still work under their prefix (/zh/…) for previewing, but are not linked anywhere,
 * and old WordPress links in those languages keep going to the English page.
 */
export const LISTED: ReadonlySet<Locale> = new Set(
  ['en', ...(process.env.LISTED_LOCALES || 'en,id').split(',').map((s) => s.trim())].filter((s): s is Locale => (LOCALES as readonly string[]).includes(s)),
)

/**
 * Languages whose interface text has been reviewed by a person. Until then every page in that
 * language is noindex and gets no hreflang, so search engines only see reviewed translations.
 */
export const REVIEWED: Record<Locale, boolean> = { en: true, id: false, fr: false, zh: false, ko: false, ja: false, de: false, ru: false, es: false }

type Store = { lang: Locale; strings: Map<string, string> }
const als = new AsyncLocalStorage<Store>()

export const runWithLocale = <T>(lang: Locale, strings: Map<string, string>, fn: () => T): T => als.run({ lang, strings }, fn)
export const currentLocale = (): Locale => als.getStore()?.lang ?? DEFAULT_LOCALE
/** BCP 47 tag for Intl date and number formatting in the current language. */
export const intlLocale = (): string => INTL[currentLocale()]
export const isLocale = (s: string | undefined): s is Locale => !!s && (LOCALES as readonly string[]).includes(s)

/** Interface text in the current language, falling back to the English given in code. {name} placeholders are filled from vars. */
export function t(key: string, en: string, vars?: Record<string, string | number>): string {
  const store = als.getStore()
  const text = (store && store.lang !== 'en' && store.strings.get(key)) || en
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : text
}

const PREFIX = new RegExp(`^/(${LOCALES.filter((l) => l !== 'en').join('|')})(/.*|$)`)
/** /id/tours/x/ -> { lang: 'id', path: '/tours/x/' }. */
export function splitLocale(pathname: string): { lang: Locale; path: string } {
  const m = pathname.match(PREFIX)
  return m ? { lang: m[1] as Locale, path: m[2] || '/' } : { lang: 'en', path: pathname }
}
/** A site path in a given language (default: the current one). */
export const localePath = (path: string, lang: Locale = currentLocale()): string => (lang === 'en' ? path : `/${lang}${path}`)

/* ---------- Translations from the CMS ---------- */

const CMS_URL = (process.env.CMS_URL || 'http://localhost:3001').replace(/\/$/, '')
const cache = new Map<Locale, { at: number; map: Map<string, string> }>()

/** All interface texts for a language (cached for 5 minutes; keeps the last good copy if the CMS is down). */
export async function loadStrings(lang: Locale): Promise<Map<string, string>> {
  if (lang === 'en') return new Map()
  const hit = cache.get(lang)
  if (hit && Date.now() - hit.at < 300_000) return hit.map
  try {
    const url = `${CMS_URL}/api/ui-strings?limit=0&pagination=false&depth=0&locale=${lang}&fallback-locale=none&select[key]=true&select[text]=true`
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`CMS ${res.status} for ui-strings`)
    const data = (await res.json()) as { docs: { key: string; text?: string | null }[] }
    const map = new Map(data.docs.filter((d) => d.text).map((d) => [d.key, d.text as string]))
    cache.set(lang, { at: Date.now(), map })
    return map
  } catch (error) {
    console.error(error)
    return hit?.map ?? new Map()
  }
}

/* ---------- Text that lives in data (labels, holy days, dewasa, outings) ---------- */

/** English source of every data text, by key; read by `npm run i18n:extract`. */
export const REGISTRY = new Map<string, string>()

/** A label table whose values come back in the current language: KIND_LABEL['sea'] -> t('temple.kind.sea', ...). */
export function localizedRecord<T extends Record<string, string>>(prefix: string, rec: T): T {
  for (const [k, v] of Object.entries(rec)) REGISTRY.set(`${prefix}.${k}`, v)
  return new Proxy(rec, {
    get: (o, k) => (typeof k === 'string' && Object.hasOwn(o, k) ? t(`${prefix}.${k}`, o[k as keyof T] as string) : Reflect.get(o, k)),
  })
}

/** A data object whose chosen text fields (strings or string arrays) come back in the current language. */
export function localizedItem<T extends object>(prefix: string, obj: T, fields: (keyof T & string)[]): T {
  for (const f of fields) {
    const v = obj[f] as unknown
    if (typeof v === 'string') REGISTRY.set(`${prefix}.${f}`, v)
    else if (Array.isArray(v)) v.forEach((s, i) => typeof s === 'string' && REGISTRY.set(`${prefix}.${f}.${i}`, s))
  }
  const set = new Set<string | symbol>(fields)
  return new Proxy(obj, {
    get(o, k) {
      const v = Reflect.get(o, k) as unknown
      if (!set.has(k)) return v
      if (typeof v === 'string') return t(`${prefix}.${String(k)}`, v)
      if (Array.isArray(v)) return v.map((s, i) => (typeof s === 'string' ? t(`${prefix}.${String(k)}.${i}`, s) : s))
      return v
    },
  })
}
